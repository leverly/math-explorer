"""Regenerate missing story lines from each lesson's voice.json."""
import asyncio, json
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent
ACTORS = {'keeper':'Yunxi', 'fox':'Xiaoxiao', 'little':'Xiaoyi'}

async def main():
    jobs = []
    for lesson in ('farm','pasture','snail'):
        folder = ROOT / lesson
        for key, line in json.loads((folder/'voice.json').read_text()).items():
            role = next((name for name in ACTORS if key.startswith(name)), None)
            if role:
                jobs.append((folder/'voice'/(key+'.mp3'), line, ACTORS[role]))
    for attempt in range(3):
        for path, line, actor in jobs:
            if path.exists() and path.stat().st_size > 4000:
                continue
            tmp = path.with_suffix('.part')
            try:
                voice = 'zh-CN-'+actor+'Neural'
                await edge_tts.Communicate(line, voice, rate='-5%').save(str(tmp))
                if tmp.stat().st_size > 4000:
                    tmp.replace(path)
                    print(path.name, path.stat().st_size, flush=True)
            except Exception as exc:
                print(path.name, type(exc).__name__, str(exc)[:100], flush=True)
                if isinstance(exc, OSError) and not attempt:
                    raise
            await asyncio.sleep(.45)
    missing = [p.name for p,_,_ in jobs if not p.exists() or p.stat().st_size <= 4000]
    if missing:
        raise SystemExit(str(missing))

if __name__ == '__main__':
    asyncio.run(main())
