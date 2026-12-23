export function homeLink(className) {
 const isStandaloneFile = location.protocol === 'file:' &&
   !document.querySelector('script[src="./lesson.js"]')
 const href = isStandaloneFile ? 'https://leverly.github.io/math-explorer/' : '../index.html'
 return `<a class="home-link ${className}" href="${href}">返回首页</a>`
}
