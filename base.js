const $ = (s) => document.querySelector(s),
  main = $('main'),
  dialog = $('dialog')
const rub = (n) => n.toLocaleString('ru-RU') + ' ₽'
const date = (i = 0) => {
  let d = new Date()
  d.setDate(d.getDate() + i)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
const day = (d) =>
  new Date(d + 'T12:00').toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    weekday: 'short',
  })
const select = (id, label, list, v) =>
  `<label>${label}<select id="${id}">${list.map((x) => `<option ${v == x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`
const photo = (i, alt) => `<img loading="lazy" src="${i}.webp" alt="${alt}">`
// Paths inherit the foreground colour and never depend on the platform emoji font.
const icon = (path, weight = 2) =>
  `<svg class="icon" aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
const icons = {
  diagonal: icon('M5 19 19 5M6 5h13v13'),
  right: icon('M3 12h18m-7-7 7 7-7 7'),
  left: icon('M21 12H3m7-7-7 7 7 7'),
  down: icon('M12 3v18m-7-7 7 7 7-7'),
  menu: icon('M3 6h18M3 12h18M3 18h18'),
  close: icon('M5 5l14 14M19 5 5 19'),
  plus: icon('M4 12h16M12 4v16'),
}
const btn = (text, action, cl = '') =>
  `<button type="button" class="${cl}" data-do="${action}">${text}</button>`
const actions = { close: () => dialog.close(), menu: () => modal('Меню', $('nav').innerHTML) }
let trigger
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-do]')
  if (target) {
    const [key, index] = target.dataset.do.split(':')
    trigger = target
    try {
      actions[key](Number(index))
    } finally {
      trigger = null
    }
  }
  if (e.target.closest('dialog a')) dialog.close()
})
const header = (logo, links, cta) =>
  `<header><a class="brand" href="#top">${logo}</a><nav>${Object.entries(links)
    .map(([id, t]) => `<a href="#${id}">${t}</a>`)
    .join(
      '',
    )}</nav>${cta}<button class="menu" aria-label="Меню" data-do="menu">${icons.menu}</button></header>`
const footer = (name, questions, location) =>
  `<section id="faq"><h2>Частые вопросы</h2>${questions.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section><footer id="contact"><h3>${name}</h3><p>${location}</p><small>Демо · Тестовые данные. Без отправки и оплаты.</small></footer>`
function modal(title, content) {
  const previousTitle = dialog.open && $("#modalTitle").textContent
  dialog.onchange = null
  dialog.innerHTML = `<button class="close" aria-label="Закрыть" data-do="close">${icons.close}</button><h2 id="modalTitle">${title}</h2>${content}`
  if (!dialog.open) {
    const source = trigger?.getBoundingClientRect()
    dialog.showModal()
    openFrom(source)
  } else if (previousTitle !== title) {
    Array.from(dialog.children).slice(1).forEach((item, i) =>
      reveal(item, 7, 240, Math.min(i, 3) * 32))
  }
  dialog.scrollTop = 0
  dialog.querySelector('button').focus()
}
function success(summary) {
  modal(
    'Готово!',
    `<div class="bill">${summary}</div>${btn('Закрыть', 'close')}`,
  )
  $('#modalTitle').insertAdjacentHTML('afterbegin',
    '<svg class="confirmed" aria-hidden="true" viewBox="0 0 32 32"><path pathLength="1" d="M5 16l7 7L27 8"/></svg>')
}
const extras = (items) =>
  items
    .map(
      ([t, p]) =>
        `<label class="extra"><input type="checkbox" value="${p}">${t}<b>${rub(p)}</b></label>`,
    )
    .join('')
const selectedExtras = () =>
  [...dialog.querySelectorAll(':checked')].filter((e) => e.type === 'checkbox')
const extraCost = () => selectedExtras().reduce((s, e) => s + Number(e.value), 0)
const extraText = () =>
  selectedExtras()
    .map((e) => '<br>' + e.parentNode.childNodes[1].textContent)
    .join('')
