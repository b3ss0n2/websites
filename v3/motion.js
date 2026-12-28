const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const activeMotion = new Set()
const figure = value => `<span class="figure">${value}</span>`
const amount = value => figure(rub(value))

function play(node, frames, duration = 200, delay = 0) {
  if (!node?.animate || reducedMotion.matches) return
  // Only interrupt our own transition on this element, leaving CSS effects alone.
  for (const a of activeMotion) if (a.effect.target === node) a.cancel()
  const a = node.animate(frames, { duration, delay, fill:'backwards', easing:'cubic-bezier(.22,.74,.24,1)' })
  activeMotion.add(a)
  a.oncancel = a.onfinish = () => activeMotion.delete(a)
}
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) activeMotion.forEach(a => a.cancel())
})

function reveal(node, distance = 5, duration = 190, delay = 0) {
  play(node, [{opacity:.45, translate:'0 '+distance+'px'}, {opacity:1, translate:'0 0'}], duration, delay)
}

function openFrom(source) {
  if (!source || reducedMotion.matches) return
  const box = dialog.getBoundingClientRect()
  const photo = dialog.querySelector('.enlarged')
  const target = photo ? photo.getBoundingClientRect() : box
  const dx = source.x + source.width/2 - target.x - target.width/2
  const dy = source.y + source.height/2 - target.y - target.height/2
  const ratio = photo ? source.width/target.width : .94
  const offset = photo ? 1 : .06
  play(dialog, [
    {opacity:photo ? .8 : 0, transform:`translate(${dx*offset}px,${dy*offset}px) scale(${ratio})`},
    {opacity:1, transform:'none'}
  ], photo ? 330 : 210)
}
dialog.addEventListener('close', () => {
  if (!dialog.open) dialog.getAnimations({subtree:true}).forEach(a=>a.cancel())
})

// Measure in-flight positions first, so repeated filters don't start at stale coordinates.
function results(container, html, direction = 0) {
  const move = !reducedMotion.matches && container.childElementCount
  const previous = new Map()
  if (move) for (const item of container.querySelectorAll('[data-key]')) {
    previous.set(item.dataset.key, item.getBoundingClientRect())
  }
  container.innerHTML = html
  if (!move) return
  const layout = Array.from(container.children, el=>[el,el.getBoundingClientRect()])
  layout.forEach(([item,box],index)=>{
    const old = previous.get(item.dataset.key)
    if (old) {
      const dx = old.left-box.left, dy = old.top-box.top
      if (Math.abs(dx)+Math.abs(dy)>1)
        play(item,[{translate:dx+'px '+dy+'px'},{translate:'0 0'}],230)
    } else {
      const from = direction ? (direction*14)+'px 0' : '0 6px'
      play(item,[{opacity:.35,translate:from},{opacity:1,translate:'0 0'}],190,Math.min(index,3)*18)
    }
  })
}
