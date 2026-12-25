import { createCipheriv, randomBytes } from 'node:crypto'
import { chmod, readFile, realpath, writeFile } from 'node:fs/promises'
import { basename, dirname, isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const [reportArg, keyArg] = process.argv.slice(2)
if (!reportArg || !keyArg) {
  console.error('Usage: node scripts/reports/package.mjs <report.html> <private-key-file>')
  process.exit(1)
}

const repo = fileURLToPath(new URL('../../', import.meta.url))
const target = resolve(keyArg)
const keyPath = await realpath(target).catch(async error => {
  if (error.code !== 'ENOENT') throw error
  return resolve(await realpath(dirname(target)), basename(target))
})
const fromRepo = relative(repo, keyPath)
if (!fromRepo || !(isAbsolute(fromRepo) || fromRepo.startsWith('../'))) {
  throw new Error('Place the key file outside the repository.')
}

async function readKey() {
  try {
    const token = (await readFile(keyPath, 'utf8')).trim()
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error('Invalid report key.')
    return Buffer.from(token, 'base64url')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    const key = randomBytes(32)
    await writeFile(keyPath, key.toString('base64url') + '\n', { flag: 'wx', mode: 0o600 })
    return key
  }
}

function insert(source, marker, replacement) {
  if (source.split(marker).length !== 2) {
    throw new Error('Expected exactly one report marker: ' + marker.slice(0, 80))
  }
  return source.replace(marker, () => replacement)
}

const [report, recap, styles, interaction] = await Promise.all([
  readFile(reportArg, 'utf8'),
  readFile(new URL('./recap.html', import.meta.url), 'utf8'),
  readFile(new URL('./recap.css', import.meta.url), 'utf8'),
  readFile(new URL('./recap.js', import.meta.url), 'utf8'),
])

let html = insert(report, '</head>',
  '<meta name="robots" content="noindex, nofollow">\n<meta name="referrer" content="no-referrer">\n' +
  '<style>\n' + styles + '</style>\n</head>')
const supplier = '  <section class="section" aria-labelledby="supplier-title">'
html = insert(html, supplier, recap + '\n' + supplier)
const download = '      <a class="download" id="download-html"'
html = insert(html, download, '      <a class="recap-jump" href="#year-recap">Твой год в закупках</a>\n' + download)
const products = '    <h3>Товары участника</h3>'
const recapButton = '    <button type="button" class="recap-person-button" data-open-recap="${escape(person.handle || person.name)}">Итоги 2026 года</button>\n'
html = insert(html, products, recapButton + products)
const originalDownload = `if (!["http:","https:"].includes(location.protocol)) {
  const snapshot = "<!doctype html>\\n" + document.documentElement.outerHTML;
  get("download-html").href = URL.createObjectURL(new Blob([snapshot], {type:"text/html;charset=utf-8"}));
}`
const reportDownload = `window.addEventListener("DOMContentLoaded", () => {
  const snapshot = "<!doctype html>\\n" + document.documentElement.outerHTML;
  get("download-html").href = URL.createObjectURL(new Blob([snapshot], {type:"text/html;charset=utf-8"}));
}, {once:true});`
html = insert(html, originalDownload, reportDownload)
html = insert(html, '</body>', '<script>\n' + interaction + '</script>\n</body>')

const key = await readKey()
await chmod(keyPath, 0o600)
const iv = randomBytes(12)
const cipher = createCipheriv('aes-256-gcm', key, iv)
const payload = Buffer.concat([iv, cipher.update(gzipSync(html)), cipher.final(), cipher.getAuthTag()])
await writeFile(new URL('../../public/reports/report.bin', import.meta.url), payload)
console.log('Packaged the report in public/reports/report.bin.')
