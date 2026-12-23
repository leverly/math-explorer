const { chromium } = require('playwright')
const {existsSync}=require('node:fs')
const cached=process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell'
const fallback=!existsSync(chromium.executablePath()) && existsSync(cached) ? cached : undefined
module.exports = () => chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || fallback,
  args: process.platform === 'darwin'
    ? ['--enable-unsafe-swiftshader', '--enable-gpu', '--use-angle=metal']
    : ['--enable-unsafe-swiftshader']
})
