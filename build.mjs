import { mkdirSync, copyFileSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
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
const html = (title, desc, body) =>
  `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} — ${desc}</title><meta name="description" content="${desc}"><meta name="robots" content="noindex"><link rel="icon" href="data:,">${body}</html>`
mkdirSync('dist', { recursive: true })
let links = ''
for (const [id, [name, desc, fonts]] of Object.entries(sites)) {
  if (!readdirSync(id).includes('app.js')) continue
  const dir = 'dist/' + id + '/'
  mkdirSync(dir, { recursive: true })
  let css = ''
  for (const file of readdirSync('fonts')) {
    const family = file.split(/[.0-9]/)[0]
    if (!fonts.split(' ').includes(family)) continue
    copyFileSync('fonts/' + file, dir + file)
    if (file.endsWith('ttf'))
      css += `@font-face{font-family:${family};src:url(${file});font-weight:${file.match(/\d+/)[0]};font-display:swap}\n`
  }
  for (const file of readdirSync(id))
    if (file.endsWith('.webp')) copyFileSync(id + '/' + file, dir + file)
  writeFileSync(dir + 'style.css', css + read('base.css') + read(id + '/style.css'))
  writeFileSync(
    dir + 'app.js',
    [read('base.js'), read(id + '/data.js'), read(id + '/app.js')].join('\n;\n'),
  )
  writeFileSync(
    dir + 'index.html',
    html(
      name,
      desc,
      '<link rel="stylesheet" href="style.css"><body><main id="top"></main><dialog aria-labelledby="modalTitle"></dialog><script src="app.js"></script></body>',
    ),
  )
  copyFileSync('previews/' + id + '.jpg', 'dist/' + id + '.jpg')
  links += `<a href="${id}/index.html"><img alt="" src="${id}.jpg"><div><strong>${name}<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg></strong>${desc}</div></a>`
}
writeFileSync(
  'dist/index.html',
  html(
    'Пять историй',
    'Сайты для малого бизнеса',
    `<style>${read('gallery.css')}</style><body><main><h1>Сайты для малого бизнеса</h1>
    <section>${links}</section></main><footer><small>Демо · Тестовые данные. Без отправки и оплаты.</small></footer></body>`,
  ),
)
