const status = document.getElementById('report-status')
const message = status.querySelector('[role="status"]')
const frame = document.getElementById('report-frame')
let reportUrl

function accessKey(fragment) {
  const token = fragment.slice(1)
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null
  const base64 = token.replaceAll('-', '+').replaceAll('_', '/')
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0))
}

async function openReport() {
  const keyBytes = accessKey(location.hash)
  if (!keyBytes) {
    message.textContent = 'Откройте полную ссылку, которую вам прислали.'
    return
  }

  try {
    const key = await crypto.subtle.importKey('raw', keyBytes, 'AES-GCM', false, ['decrypt'])
    const response = await fetch('./report.bin')
    if (!response.ok) {
      message.textContent = 'Отчёт временно недоступен. Попробуйте обновить страницу.'
      return
    }

    const payload = new Uint8Array(await response.arrayBuffer())
    const iv = payload.subarray(0, 12)
    let compressedHtml
    try {
      compressedHtml = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, payload.subarray(12))
    } catch {
      message.textContent = 'Ссылка не подошла. Проверьте, что она скопирована целиком.'
      return
    }

    const stream = new Blob([compressedHtml]).stream().pipeThrough(new DecompressionStream('gzip'))
    const html = await new Response(stream).text()
    reportUrl = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
    frame.src = reportUrl
    frame.hidden = false
    status.hidden = true
  } catch {
    message.textContent = 'Не удалось открыть отчёт. Попробуйте обновить страницу.'
  }
}

window.addEventListener('pagehide', event => {
  if (reportUrl && !event.persisted) URL.revokeObjectURL(reportUrl)
})

openReport()
