"""Assemble offline classroom files without disturbing the other lessons."""
import shutil, zipfile
from pathlib import Path
source=Path(__file__).resolve().parent
root=source.parents[1]
title='牛吃草问题'
out=root/'六步互动课'
out.mkdir(exist_ok=True)
files={
    title+'.html':source/'offline'/(title+'.html'),
    title+'·课堂预览.jpg':source/'checks/1440-intro.jpg',
    title+'·62秒回顾.mp4':source/'recap.mp4',
    title+'·实验单与教师提问页.pdf':source/'output/pdf'/(title+'·实验单与教师提问页.pdf')
}
guide="""数学探险号 · 第三课《牛吃草问题》

解压后，用浏览器打开“牛吃草问题.html”。无需安装或联网，讲解、音乐、互动场景和 62 秒动画都在文件里。建议小学高年级使用，约 15–20 分钟。

先播放故事，看看牛少了为什么反而多吃 4 份草，再猜 5 头牛哪天转场。逐天放牧或拖动时间轴，记下两次共吃多少份草。遮住同样多的部分，把多出的草平均分给多出的两天。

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
