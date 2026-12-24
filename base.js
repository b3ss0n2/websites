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

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const activeMotion = new Set()
function play(node, frames, duration, delay = 0, easing = 'cubic-bezier(.2,.7,.25,1)') {
  if (!node?.animate || reducedMotion.matches) return
  const animation = node.animate(frames, { duration, delay, fill: 'backwards', easing })
  activeMotion.add(animation)
  animation.onfinish = animation.oncancel = () => activeMotion.delete(animation)
}

function reveal(node, distance = 6, duration = 240, delay = 0) {
  play(node, [
    { opacity: .35, translate: '0 '+distance+'px' },
    { opacity: 1, translate: '0 0' },
  ], duration, delay)
}

function openFrom(source) {
  if (!source || reducedMotion.matches) return
  const box = dialog.getBoundingClientRect()
  // Keep the origin within the viewport even for partially visible triggers.
  const dx = Math.max(0, Math.min(innerWidth, source.x + source.width / 2)) - (box.x + box.width / 2)
  const dy = Math.max(0, Math.min(innerHeight, source.y + source.height / 2)) - (box.y + box.height / 2)
  play(dialog, [
    { opacity: 0, transform: `translate(${dx * .42}px, ${dy * .42}px) scale(.72)` },
    { opacity: 1, transform: 'none' },
  ], 350, 0, 'cubic-bezier(.18,.82,.22,1)')
}
dialog.addEventListener('close', () => {
  if (!dialog.open) dialog.getAnimations().forEach(animation => animation.cancel())
})

function stagger(items) {
  Array.from(items).forEach((item, i) => reveal(item, 14, 390, Math.min(i, 4) * 55))
}

// Measure the current visual positions before replacing filtered results.
// Rapid filter changes start from the in-flight positions of surviving items.
function results(container, html) {
  if (reducedMotion.matches || !container.childElementCount) {
    container.innerHTML = html
    return
  }
  const positions = new Map(Array.from(container.querySelectorAll('[data-key]'),
    item => [item.dataset.key, item.getBoundingClientRect()]))
  container.innerHTML = html
  const layout = Array.from(container.children, item => [item, item.getBoundingClientRect()])
  layout.forEach(([item, rect], i) => {
    const old = positions.get(item.dataset.key)
    if (!old) return reveal(item, 10, 290, Math.min(i, 4) * 42)
    const x = old.left - rect.left, y = old.top - rect.top
    if (Math.abs(x) + Math.abs(y) > 1) {
      play(item, [{ translate: x+'px '+y+'px' }, { translate: '0 0' }], 360)
    } else if (container.id === 'cards') {
      reveal(item.querySelector('button'), 4, 180)
    }
  })
}

const figure = value => `<span class="figure">${value}</span>`
const amount = value => figure(rub(value))

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) activeMotion.forEach(animation => animation.cancel())
})

document.addEventListener('DOMContentLoaded', () => {
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const rows = new Map()
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const item = entry.target
        observer.unobserve(item)
        if (item.matches(':focus-within') || reducedMotion.matches) continue
        if (item.matches('section, h2')) {
          reveal(item, 14, 420)
        } else {
          const group = item.parentElement
          if (!rows.has(group)) rows.set(group, [])
          rows.get(group).push(item)
        }
      }
      rows.forEach(stagger)
    })
    for (const section of main.querySelectorAll('main > section:not(.hero)')) {
      const group = section.querySelector('.grid, .programs, .people, #lessons, #team > .split')
      const elements = group ? [section.querySelector('h2'), ...group.children] : [section]
      for (const item of elements) {
        if (item && item.getBoundingClientRect().top >= innerHeight) observer.observe(item)
      }
    }
  }
  // Animate only replaced results, leaving filters and input focus in place.
  const updates = new MutationObserver(records => {
    for (const node of new Set(records.map(record => record.target))) {
      if (!node.isConnected || !node.textContent) continue
      if (node.matches('.bill, #estimate, #sizeGuide, #explain, #problem, #slots')) {
        reveal(node,4,210)
      }
    }
  })
  main.querySelectorAll('#estimate, #sizeGuide, #explain, #problem')
    .forEach(node => updates.observe(node, { childList:true }))
  updates.observe(dialog, { childList:true, subtree:true })
})
