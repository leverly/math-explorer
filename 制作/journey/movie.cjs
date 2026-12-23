const start=require('../snail/browser.cjs')
const fs=require('node:fs')
const path=require('node:path')
const {spawn,execFileSync}=require('node:child_process')
const {once}=require('node:events')
const {pathToFileURL}=require('node:url')
const esbuild=require('../farm/node_modules/esbuild')
process.chdir(__dirname)
const times=[0,7,15,22,30,37,45,52.5,62]
const fps=24

function mix(id){
  const args=['-nostdin','-loglevel','error','-y','-i','checks/'+id+'-raw.mp4','-stream_loop','-1','-i','../snail/theme.mp3']
  const filters=['[1:a]atrim=0:62,volume=0.16,afade=t=out:st=60:d=2[bg]']
  for(let i=0;i<8;i++){
    const voice=id+'/voice/film'+(i+1)+'.mp3'
    const length=Number(execFileSync('ffprobe',['-v','error','-of','csv=p=0','-show_entries','format=duration',voice]))
    const rate=Math.max(1,length/(times[i+1]-times[i]-.4))
    args.push('-i',voice)
    filters.push(`[${i+2}:a]atempo=${rate},adelay=${times[i]*1000+150}:all=1[v${i}]`)
  }
  filters.push('[bg][v0][v1][v2][v3][v4][v5][v6][v7]amix=inputs=9:duration=first:normalize=0,alimiter=limit=0.96[mix]')
  execFileSync('ffmpeg',[...args,'-filter_complex',filters.join(';'),'-map','0:v','-map','[mix]','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart',id+'/recap.mp4'])
}
function html(id){
  const js=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:['movie.js'],bundle:true,write:false,define:{MOVIE:JSON.stringify(id)}}).outputFiles[0].text
  return `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;font:800 26px "PingFang SC","Microsoft YaHei",sans-serif;color:#12314a;background:#88d5fe url(../${id==='meeting'?'bay':'hills'}.webp) center/100% 100%;height:100vh;text-align:center}
  h1{font-size:45px;margin:0;padding-top:25px;text-shadow:0 3px 0 #ffffff82}
  aside{display:inline-flex;gap:26px;padding:9px 24px;background:#fffff6;border-radius:40px;margin-top:12px}
  b{color:#ba3116}b+b{color:#13519a}
  #field{position:absolute;width:100%;height:452px;top:155px}
  #stage{width:100%;height:100%;overflow:visible}.charged{display:none}
  footer{position:absolute;bottom:0;left:0;right:0;color:white;background:#123550f2;letter-spacing:1px;line-height:90px;font-size:28px}
  .cover #field{top:0;height:100%}.cover #field~*,.cover h1,.cover aside{display:none}
  </style><h1></h1><aside></aside><div id="field"><svg id="stage"></svg></div><footer></footer>
  <script>const script=${fs.readFileSync(id+'/voice.json','utf8')};${js}</script>`
}
async function render(browser,id,film){
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',e=>console.error(e))
  const temp=path.resolve('checks',id+'-movie.html')
  fs.writeFileSync(temp,html(id))
  await page.goto(pathToFileURL(temp).href)
  if(film){
    const enc=spawn('ffmpeg',['-nostdin','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-i','-','-an','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-preset','fast','checks/'+id+'-raw.mp4'],{stdio:['pipe','inherit','inherit']})
    const exited=once(enc,'exit')
    let last,frame
    for(let i=0;i<8;i++){
      const count=(times[i+1]-times[i])*fps
      for(let f=0;f<count;f++){
        const key=await page.evaluate(([i,f])=>window.drawFrame(i,f),[i,f/count])
        if(key!==last)frame=await page.screenshot({type:'jpeg',quality:95})
        last=key
        if(!enc.stdin.write(frame))await once(enc.stdin,'drain')
      }
      console.log(id,i+1)
    }
    enc.stdin.end()
    if((await exited)[0])throw new Error('Video encoding failed')
    mix(id)
  }
  await page.setViewportSize({width:1080,height:540})
  await page.evaluate(()=>window.showCover())
  await page.screenshot({path:'../../site/covers/'+id+'.jpg',quality:94})
  await page.close()
}
async function generate(browser,film=false){
  fs.mkdirSync('checks',{recursive:true})
  for(const id of ['meeting','pursuit'])await render(browser,id,film)
}
module.exports=generate
if(require.main===module) start().then(async browser=>{
  try{await generate(browser,process.argv.includes('--film'))}finally{await browser.close()}
})
