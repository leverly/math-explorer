"""Optional re-recording. Only missing lines are synthesized."""
import asyncio, edge_tts, pathlib, json
async def main():
    jobs=json.loads(pathlib.Path('voice.json').read_text())
    for turn in range(5):
        missing=[(k,v) for k,v in jobs.items() if not (p:=pathlib.Path('voice',k+'.mp3')).exists() or p.stat().st_size<4000]
        if not missing: return
        print('Still needed:',len(missing),flush=True)
        for k,v in missing:
            path=pathlib.Path('voice',k+'.mp3')
            try:
                voice = {'radioRed':'zh-CN-YunxiNeural', 'radioBlue':'zh-CN-XiaoyiNeural'}.get(k, 'zh-CN-XiaoxiaoNeural')
                await edge_tts.Communicate(v,voice,rate='-4%').save(str(path)+'.part')
                pathlib.Path(str(path)+'.part').replace(path)
                print(k,path.stat().st_size,flush=True)
            except Exception as e: print(k,type(e).__name__,flush=True)
            await asyncio.sleep(.75)
if __name__ == '__main__':
    import os
    for lesson in ('meeting', 'pursuit'):
        os.chdir(pathlib.Path(__file__).resolve().parent / lesson)
        pathlib.Path('voice').mkdir(exist_ok=True)
        asyncio.run(main())
