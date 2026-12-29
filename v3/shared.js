const demo = '<small>Демо · Тестовые данные. Без отправки и оплаты.</small>'
const questions = rows => rows.map(([q,a]) =>
  `<details><summary>${q}</summary><p>${a}</p></details>`).join('')
function focusAt(target, control = target) {
  if (control.tabIndex === -1 && !control.hasAttribute('tabindex')) control.setAttribute('tabindex','-1')
  control.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
}
function pressChoice(group, value) {
  const marker = group.querySelector('.selection')
  const from = marker?.getBoundingClientRect()
  let selected
  for (const button of group.querySelectorAll('button')) {
    const active = button.dataset.do.split(':')[1] === String(value)
    if (active) selected = button
    button.setAttribute('aria-pressed', active)
  }
  if (!group.matches('#sizes, .times, #week') || !selected || selected.contains(marker)) return
  // Only the outline moves. Each label keeps its matching background throughout.
  const outline = marker || document.createElement('i')
  outline.className = 'selection'
  outline.setAttribute('aria-hidden','true')
  outline.getAnimations().forEach(a=>a.cancel())
  selected.prepend(outline)
  if (!from?.width) return
  const to = outline.getBoundingClientRect()
  if (!to.width) return
  const dx = from.left - to.left
  if (Math.abs(from.top-to.top)>1) {
    // Wrapped rows have no clear horizontal path between choices.
    play(outline,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],160)
  } else {
    // Keep the moving edge below the text, even when skipping several choices.
    const edge = 'inset(calc(100% - 3px) -2px -2px)'
    play(outline, [
      {transform:`translateX(${dx}px) scaleX(${from.width/to.width})`,clipPath:edge},
      {transform:'none',clipPath:edge,offset:.87},
      {transform:'none',clipPath:'inset(-2px)'}
    ],230)
  }
}

function finish(title, summary, mark) {
  modal(title,'<div class="bill">'+summary+'</div>'+btn('Закрыть','close'))
  $('#modalTitle').insertAdjacentHTML('afterbegin',
    '<svg class="confirmed" aria-hidden="true" viewBox="0 0 32 32"><path pathLength="1" d="'+mark+'"/></svg>')
}

// Capture also covers lazy photos and cards inserted after filtering.
document.addEventListener('load', event => {
  const img = event.target
  if (!(img instanceof HTMLImageElement) || reducedMotion.matches) return
  img.animate([{filter:'blur(6px)'}, {filter:'blur(0)'}], {duration:260, easing:'ease-out'})
}, true)

async function loadHeroPhoto() {
  const hero = $('.hero')
  hero.style.setProperty('--image', 'var(--preview, url(hero.webp))')
  const image = new Image()
  image.fetchPriority = 'high'
  image.src = 'hero.webp'
  try {
    await image.decode()
  } catch {
    return // Keep the embedded thumbnail if the network fails.
  }
  // The visitor may already have switched to another slide.
  if (!hero.dataset.photo) setHeroPhoto(hero, image.src)
}

function setHeroPhoto(hero, src) {
  hero.dataset.photo = src
  hero.querySelector('.outgoing')?.remove()
  if (!reducedMotion.matches && hero.animate) {
    const layer = document.createElement('div')
    layer.className = 'outgoing'
    layer.style.backgroundImage = getComputedStyle(hero).backgroundImage
    hero.prepend(layer)
    const fade = layer.animate([{opacity:1},{opacity:0}], {duration:420,easing:'ease-out'})
    activeMotion.add(fade)
    fade.onfinish = fade.oncancel = () => {
      activeMotion.delete(fade)
      layer.remove()
    }
  }
  hero.style.setProperty('--image', `url("${src}")`)
}
