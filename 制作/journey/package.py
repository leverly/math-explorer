"""Package both self-contained classroom lessons and their print and video materials."""
from pathlib import Path
from shutil import copyfile
from zipfile import ZipFile, ZIP_DEFLATED

source = Path(__file__).resolve().parent
root = source.parents[1]
out = root / '六步互动课'
out.mkdir(exist_ok=True)

for slug, title, opening in [
    ('meeting', '相遇问题', '先点两艘船的对话框听对讲机，再试试原地等。电量归零时暂停，让学生说说为什么还差一段。回到起点，模拟两船相向行驶。'),
    ('pursuit', '追击问题', '先听两队的赛前判断，看第 1 分钟的回放。让学生找出蓝队原来的位置，再拖动时间，观察前轮并判定谁先到。'),
]:
    files = {
        title+'.html': source/slug/'offline'/(title+'.html'),
        title+'·课堂预览.jpg': source/'checks'/(slug+'-intro.jpg'),
        title+'·62秒回顾.mp4': source/slug/'recap.mp4',
        title+'·实验单与教师提问页.pdf': out/(title+'·实验单与教师提问页.pdf'),
    }
    guide = f"""数学探险号 · {title}

解压后，用浏览器打开《{title}》的 HTML 文件。课件含中文配音、音乐、动画与操作场景，可离线使用。适合小学四至六年级，建议用时 15–20 分钟。

{opening}

顶部六个环节可直接进入。第三步可拖动时间、逐分进退或播放。自由实验可更改速度与间隔，点返回课堂继续原任务。声音菜单可分别开关讲解、音乐和提示音。刷新页面会重新开始。

PDF 第 1 页供学生填写，第 2 页是教师提问与参考答案。62 秒回顾可在通关后观看，也可单独播放 MP4。
"""
    archive = root/(title+'·互动课完整包.zip')
    with ZipFile(archive, 'w', compression=ZIP_DEFLATED) as bundle:
        for name, file in files.items():
            if file.stat().st_size < 10000:
                raise ValueError(file)
            if file != out/name:
                copyfile(file, out/name)
            bundle.write(file, title+'/'+name)
        bundle.writestr(title+'/使用说明.txt', guide.encode('utf-8-sig'))
    with ZipFile(archive) as bundle:
        assert bundle.testzip() is None
        for name in files:
            assert bundle.read(title+'/'+name) == (out/name).read_bytes()
    print(archive.name, archive.stat().st_size)
