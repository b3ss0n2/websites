import { mkdirSync, copyFileSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
const sites = {
  forest: ['Тихолесье', 'Глэмпинг у озера на Урале. Выберите домик и даты отдыха', 'forum manrope'],
  steam: [
    'Жаръ',
    'Частные бани в Екатеринбурге. Расчёт стоимости и выбор сеанса',
    'prata golostext',
  ],
  flowers: ['Лепеста', 'Авторские букеты с доставкой по Екатеринбургу', 'prata manrope'],
  body: ['выдох', 'Студия пилатеса в Екатеринбурге. Направления и расписание', 'forum manrope'],
  learn: [
    'Разбор',
    'Онлайн-подготовка к ОГЭ и ЕГЭ по математике и русскому языку',
    'unbounded golostext',
  ],
}
const read = (p) => readFileSync(p, 'utf8')
const viewport = read('viewport.css')
const galleryStyles = viewport + read('v3/gallery.css')
const thumbnails = JSON.parse(read('v3/thumbnails.json'))
function thumbnailStyles(site) {
  return Object.entries(thumbnails[site]).map(([file, url]) => {
    const selector = site === 'gallery' ? `#open[data-preview="${file}"]`
      : file === 'hero.webp' ? '.hero' : `img[src="${file}"]`
    return `${selector}{--preview:url("${url}")}\n`
  }).join('')
}
const html = (title, desc, body) =>
  `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} — ${desc}</title><meta name="description" content="${desc}"><meta name="robots" content="noindex"><link rel="icon" href="data:,">${body}</html>`
mkdirSync('dist', { recursive: true })
const formats = {
  forest: 'Многостраничный сайт с бронированием',
  steam: 'Премиальный лендинг с калькулятором',
  flowers: 'Интернет-магазин с доставкой',
  body: 'Лендинг с интерактивным расписанием',
  learn: 'Многостраничный образовательный сайт',
}
const highlights = {
  forest: 'Сравните дома по цене за весь срок и добавьте чан к бронированию.',
  steam: 'Рассчитайте стоимость для компании с учётом ритуалов для каждого гостя.',
  flowers: 'Выберите размер, добавьте открытку и назначьте доставку на удобный день.',
  body: 'Найдите свободный вечер у любимого тренера и запишитесь на занятие.',
  learn: 'Посмотрите план на месяц по предмету и выберите время пробного урока.',
}
const pages = {
  forest: ['Сосна', 'Плёс', 'Крона'],
  learn: ['Старт ОГЭ · 8 класс', 'ОГЭ · 9 класс', 'Старт ЕГЭ · 10 класс', 'ЕГЭ · 11 класс'],
}
for (const version of ['', 'v2/', 'v3/']) {
  const root = 'dist/' + version
  const third = version === 'v3/'
  let links = ''
  for (const [id, [name, desc, fonts]] of Object.entries(sites)) {
    if (!readdirSync(id).includes('app.js')) continue
    const dir = root + id + '/'
    mkdirSync(dir, { recursive: true })
    let css = ''
    for (const file of readdirSync('fonts')) {
      const family = file.split(/[.0-9]/)[0]
      if (!fonts.split(' ').includes(family)) continue
      copyFileSync('fonts/' + file, dir + file)
      if (file.endsWith('ttf'))
        css += `@font-face{font-family:${family};src:url(${file});font-weight:${file.match(/\d+/)[0]};font-display:swap}\n`
    }
    const source = third ? version + id : id
    for (const folder of new Set([id, source])) {
      for (const file of readdirSync(folder))
        if (file.endsWith('.webp')) copyFileSync(folder + '/' + file, dir + file)
    }
    const styles = third ? ['v3/shared.css', source + '/style.css'] : [id + '/style.css']
    const hasDates = id === 'forest' || id === 'steam'
    if (third) css += thumbnailStyles(id)
    if (version === 'v2/') styles.push('v2/' + id + '.css')
    if (hasDates) styles.push('date-fields.css')
    css += viewport + read('base.css') + styles.map(read).join('')
    writeFileSync(dir + 'style.css', css)
    const scripts = [id + '/data.js']
    if (hasDates) scripts.push('date-fields.js')
    if (third) scripts.push('v3/shared.js')
    scripts.push(version === 'v2/' ? 'v2/' + id + '.js' : source + '/app.js')
    const js = [read('base.js') + '\n' + read(third ? 'v3/motion.js' : 'motion.js'), ...scripts.map(read)].join('\n;\n')
    writeFileSync(dir + 'app.js', js)
    // Keep cached scripts and styles in sync when a form's markup changes.
    const revision = createHash('sha256').update(css).update(js).digest('hex').slice(0, 12)
    const siteBody = (attrs = '') =>
      `<link rel="stylesheet" href="style.css?v=${revision}"><body${attrs}><main id="top"></main><dialog aria-labelledby="modalTitle"></dialog><script src="app.js?v=${revision}"></script></body>`
    writeFileSync(dir + 'index.html', html(name, desc, siteBody()))
    if (version) {
      for (const [index, title] of (pages[id] || []).entries()) {
        writeFileSync(dir + id + '-' + index + '.html', html(name, title, siteBody(` data-page="${index}"`)))
      }
    }
    copyFileSync('previews/' + version + id + '.jpg', root + id + '.jpg')
    if (third) continue
    links += `<a href="${id}/index.html"><img alt="" src="${id}.jpg"><div><strong>${name}<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg></strong>${version ? `<b>${formats[id]}</b><p>${highlights[id]}</p>` : desc}</div></a>`
  }
  if (third) {
    mkdirSync(root + 'phone', { recursive: true })
    for (const id of Object.keys(sites)) {
      for (const v of ['v1', 'v3']) {
        const file = 'phone/' + id + '-' + v + '.jpg'
        copyFileSync('previews/' + version + file, root + file)
      }
    }
    writeFileSync(root + 'gallery.css', galleryStyles)
    for (const file of ['gallery.js', 'changes.html', 'changes.css'])
      copyFileSync(version + file, root + file)
    continue
  }
  writeFileSync(
    root + (version ? 'index.html' : 'original.html'),
    html(
      'Пять историй',
      'Сайты для малого бизнеса',
      `<style>${viewport}${read('gallery.css')}</style><body><main><h1>${version ? 'Пять форматов для бизнеса' : 'Сайты для малого бизнеса'}</h1>
      <a style="margin:0 0 32px;text-decoration:underline;text-underline-offset:5px" href="${version ? '../original.html' : 'v2/index.html'}">${version ? 'К исходным сайтам' : 'Новые версии пяти сайтов'}</a>
      <section>${links}</section></main><footer><small>Демо · Тестовые данные. Без отправки и оплаты.</small></footer></body>`,
    ),
  )
}

// Serve matching markup, styles and script in one cache entry on both gallery routes.
const gallery = read('v3/index.html')
  .replace('<link rel="stylesheet" href="gallery.css">', () => `<style>
${thumbnailStyles('gallery')}${galleryStyles}</style>`)
  .replace('<script src="gallery.js" defer></script>', '')
  .replace('</body>', () => `<script>
${read('v3/gallery.js')}</script>
</body>`)
writeFileSync('dist/v3/index.html', gallery)
writeFileSync('dist/index.html', gallery.replace('<head>', '<head>\n  <base href="v3/">'))
