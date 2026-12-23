from pathlib import Path
import numpy as np, subprocess,wave
S=48000
music=np.zeros(59*S);sfx=music.copy();voice=music.copy(); rng=np.random.default_rng(103)
def add(dest,start,data):
 p=round(start*S);dest[p:p+len(data)]+=data[:max(0,len(dest)-p)]
def osc(f,t):return np.sin(2*np.pi*f*t)
def ping(start,midi,gain=.04,dur=.78,target=music):
 f=440*2**((midi-69)/12); t=np.arange(int(S*dur))/S
 a=(osc(f,t)+.21*osc(f*2.003,t)+.11*osc(f*3.96,t)*np.exp(-11*t))*np.minimum(t*140,1)*np.exp(-t*5/dur)
 add(target,start,gain*a)
for i in range(29):
 chord=[[50,57,66,69],[47,54,62,66],[43,50,59,62],[45,52,61,64]][i%4]
 for j,p in enumerate([0,2,1,3]):ping(.15+i*2+j*.5,chord[p],.027 if not j else .014,1.3)
 if i%4 in [0,2]:
  for j,p in enumerate([[74,73,69,66],[71,69,67,62]][int(i%4==2)]):ping(.2+i*2+j*.25,p,.012,1.1)
for a,z in [(8.4,23.4),(37.2,42.2)]:
 for start in np.arange(a,z-.2,.54):
  for delta in [0,.132]:
   t=np.arange(int(S*.165))/S
   noise=np.convolve(rng.normal(0,1,len(t)),np.ones(18)/18,mode='same')
   add(sfx,start+delta,(noise*.15+osc(116,t)*.04+osc(294,t)*.016)*np.exp(-32*t)*np.minimum(220*t,1))
for i in [7.65,36.65]:
 t=np.arange(int(.69*S))/S
 env=np.minimum(t*7,1)*np.minimum((.69-t)*5,1)
 for f in [492,622,737]:add(sfx,i,osc(f,t+.00016*osc(4,t)+.002*np.exp(-19*t))*.03*env)
for start,tones in [(0,[74,81]),(23.25,[76,72]),(30,[76,79]),(42.24,[74,78,81]),(51.51,[74,78,81,86]),(57.55,[74,81,86])]:
 for i,p in enumerate(tones):ping(start+i*.132,p,.052,.9,sfx)
for i,start in enumerate([.21,8.26,14.49,23.28,29.94,37.13,44.49,51.54],1):
 data=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',f'voice/film{i}.mp3','-ar',str(S),'-ac','1','-f','f32le','-']),dtype='<f4')
 data=data*min(.82/np.max(abs(data)),.108/np.sqrt((data*data).mean()))
 if i==6:
  add(voice,start,data[:int(1.4*S)]);add(voice,41.23,data[int(1.4*S):])
 else:add(voice,start,data)
def write(name,data):
 with wave.open(name,'wb') as w:
  w.setparams((1,2,S,0,'NONE','NONE'));w.writeframes((data.clip(-.97,.97)*32767).astype('<i2').tobytes())
write('film.wav',voice+music+sfx)
write('theme.wav',music[0:16*S]*1.5)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','theme.wav','-b:a','96k','theme.mp3'],check=True)
