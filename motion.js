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
