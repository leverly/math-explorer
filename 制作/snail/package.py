"""Assemble offline classroom files without disturbing the other lessons."""
import shutil, zipfile
from pathlib import Path
source=Path(__file__).resolve().parent
root=source.parents[1]
title='蜗牛爬井'
out=root/'六步互动课'
out.mkdir(exist_ok=True)
files={
    title+'.html':source/'offline'/(title+'.html'),
    title+'·课堂预览.jpg':source/'checks/1440-intro.jpg',
    title+'·62秒回顾.mp4':source/'recap.mp4',
    title+'·实验单与教师提问页.pdf':source/'output/pdf'/(title+'·实验单与教师提问页.pdf')
}
guide="""数学探险号 · 第四课《蜗牛爬井》

解压后，用浏览器打开“蜗牛爬井.html”。无需安装或联网，讲解、音乐、互动场景和 62 秒动画都在文件里。适合小学二年级，约 10–15 分钟。

点“播放故事”，看看小狐狸约第 7 天来接蜗牛合不合适。点按钮或拖动小蜗牛到发光的横线。比较 7 米井和 8 米井，再挑战 3 米浅井和 9 格花茎。

顶部六站可直接跳转，教师可以按课堂需要选用。烧瓶按钮打开自由实验，返回箭头能回到之前的操作。声音菜单可单独控制讲解、音乐和提示音。进度保留在本次页面内。

PDF 第 1 页为学生实验单，第 2 页为教师提问与答案。MP4 可以单独投屏播放。课堂预览是首屏图片。
"""
for name,src in files.items():
    assert src.stat().st_size>10000,src
    shutil.copyfile(src,out/name)
archive=root/(title+'·互动课完整包.zip')
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for name in files:z.write(out/name,title+'/'+name)
    z.writestr(title+'/使用说明.txt',guide.encode('utf-8-sig'))
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    for name in files:assert z.read(title+'/'+name)==(out/name).read_bytes()
    print(z.namelist())
