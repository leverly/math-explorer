const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
process.chdir(__dirname)
const lessons = [
  { source: 'six', slug: 'train-bridge', cover: '课堂预览.jpg', sheet: '交付/火车过桥·课堂设计与实验单.pdf', title: '火车过桥' },
  { source: 'farm', slug: 'chicken-rabbit', cover: '鸡兔同笼·课堂预览.jpg', sheet: '六步互动课/鸡兔同笼·实验单与教师提问页.pdf', title: '鸡兔同笼' },
  { source: 'pasture', slug: 'cow-grass', cover: '牛吃草问题·课堂预览.jpg', sheet: '六步互动课/牛吃草问题·实验单与教师提问页.pdf', title: '牛吃草问题' },
  { source: 'snail', slug: 'snail-well', cover: '蜗牛爬井·课堂预览.jpg', sheet: '六步互动课/蜗牛爬井·实验单与教师提问页.pdf', title: '蜗牛爬井' }
]
fs.mkdirSync('dist', {recursive: true})
fs.writeFileSync('dist/.nojekyll', '')
fs.copyFileSync('site/index.html','dist/index.html')
fs.cpSync('site/covers','dist/covers',{recursive:true})
for (const lesson of lessons) {
  const from = path.join('制作',lesson.source)
  const out = path.join('dist',lesson.slug)
  if (!process.argv.includes('--existing')) execFileSync(process.execPath,['build.cjs'],{cwd:from,stdio:'inherit'})
  fs.cpSync(path.join(from,'dist'),out,{recursive:true})
  fs.copyFileSync(path.join('六步互动课',lesson.cover),path.join(out,'preview.jpg'))
  fs.copyFileSync(lesson.sheet,path.join(out,'worksheet.pdf'))
  fs.copyFileSync(path.join(from,'offline',lesson.title+'.html'),path.join(out,'offline.html'))
  for (const f of ['index.html','preview.jpg','worksheet.pdf','lesson.js','recap.mp4','offline.html']) {
    if (!fs.statSync(path.join(out,f)).size) throw new Error(out+'/'+f)
  }
  console.log(lesson.title, out)
}
