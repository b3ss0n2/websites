const blossom = icon('M12 2v20M2 12h20M5 5l14 14M19 5 5 19', 2.6)
const wordmark = `лепеста${blossom}`
const storageKey = 'lepesta-v3'
const bag = []
try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (Array.isArray(saved)) bag.push(...saved.filter(item =>
    typeof item?.name === 'string' && !/[<>&]/.test(item.name) &&
    Number.isSafeInteger(item.price) && item.price > 0 &&
    Number.isSafeInteger(item.qty) && item.qty > 0))
} catch { /* Storage can be disabled for local files. */ }
const unique = (i) => [...new Set(products.map((p) => p[i]))]

main.innerHTML = header(wordmark, { catalog:'Букеты',sizesGuide:'Размеры', custom:'На заказ', delivery:'Доставка' },btn('Корзина (0)','cart'))+`
<section id="bouquet" class="split" hidden></section>
<div class="cover">
  <img src="cover.webp" alt="Букет розовых пионов в руках флориста">
  <div>
    <h1>Розовые <br>пионы</h1>
    <p>Букет «Румянец» от ${rub(products[0][1])}.<br>Привезём завтра по Екатеринбургу.</p>
    ${btn('Выбрать размер','product:0')}
    <a class="text-link" href="#catalog">Все букеты</a>
  </div>
</div>
<section id="catalog"><h2>Букеты</h2>
  <div class="filters">
    ${select('price','Стоимость',['Все',...limits.map(l=>'До '+rub(l))])}
    ${select('event','Повод',['Все',...unique(3)])}
    ${select('type','Категория',['Все',...unique(4)])}
    ${select('sort','Сортировка',['По умолчанию','Сначала дешевле','Сначала дороже'])}
    ${btn('Сбросить','reset','text-link')}
  </div>
  <div id="list" aria-live="polite"></div>
</section>
<section class="split" id="custom">
  <div><h2>На ваш вкус</h2><p>Назовите сумму от 2 500 ₽ и выберите палитру. Флорист предложит состав из сезонных цветов.</p>
  ${btn('Собрать свой букет','custom')}</div>
  <div class="palette"><img loading="lazy" src="detail.webp" alt="Розовые пионы крупным планом"></div>
</section>

<section id="sizesGuide">
  <div><h2>Под вашу вазу</h2>
    <p>Сравните примерный диаметр по бутонам. Нажмите на подходящий размер, чтобы открыть букет.</p>
    ${select('compare','Букет',products.map(p=>p[0]))}
  </div>
  <div id="sizeGuide" aria-live="polite"></div>
</section>
<section id="delivery"><h2>Как получить букет</h2>
  <div><h3>Курьером</h3><p>По Екатеринбургу за ${rub(delivery)}. Принимаем заказы на ближайшую неделю начиная с завтрашнего дня.</p>
  <p>${windows.join('<br>')}</p></div>
  <div><h3>В студии</h3><p>Самовывоз бесплатно. Выберите удобный день и время в корзине.</p>
  <p>Пионовый переулок, 12<br>Ежедневно с 10:00 до 19:00</p></div>
</section>
<section class="care"><div><h2>Дома</h2>
  <p>Снимите упаковку и уберите нижние листья. Обновите срез на пару сантиметров и поставьте цветы в прохладную воду. Меняйте воду каждый день.</p></div>
  <div>${questions([
    ['Что входит в стоимость?', 'Упаковка, лента и памятка по уходу. Открытка «Для тебя» стоит ещё '+rub(cardPrice)+'.'],
    ['Какой размер подойдёт для вазы?', 'S удобно поставить на прикроватный столик, M — в центр обеденного стола. Для L понадобится устойчивая широкая ваза.'],
    ['Когда можно получить букет?', 'С завтрашнего дня в один из трёх интервалов. Привезём по городу или оставим в студии.']
  ])}</div>
</section>
<footer id="contact">Екатеринбург, Пионовый переулок, 12 · 10:00 – 19:00
  <a href="#catalog">Каталог</a>${demo}</footer>`

function catalog() {
  results($('#list'),
    products.map((product,i)=>({product,i}))
      .sort((a,b)=>[0,1,-1][$('#sort').selectedIndex]*(a.product[1]-b.product[1]))
      .map(({product:[t, p, d, o, c],i}) => {
        if (
          p > limits[$('#price').selectedIndex - 1] ||
          ($('#event').selectedIndex && o !== $('#event').value) ||
          ($('#type').selectedIndex && c !== $('#type').value)
        )
          return ''

        return `<article data-key="${i}"><button data-do="product:${i}">
          ${photo(i,d)}<span>${t}</span><b>от ${rub(p)}</b></button></article>`
      }).join('') || `<div class="empty"><p>По этим фильтрам букетов нет. Флорист может собрать другой состав.</p>
        ${btn($('#price').selectedIndex ? 'Собрать до '+rub(limits[$('#price').selectedIndex-1]) : 'Собрать по бюджету','custom')}</div>`
  )
}
$('.filters').onchange = catalog
actions.reset = () => {
  document.querySelectorAll('.filters select').forEach((e) => (e.selectedIndex = 0))
  catalog()
}
catalog()
function selection(title, basePrice, withCard) {
  const name = title + (withCard ? ' + открытка' : '')
  const price = basePrice + (withCard ? cardPrice : 0)
  return bag.find(x=>x.name===name && x.price===price) || {name, price, qty:0}
}
function adjust(item, delta) {
  if (!item.qty && delta>0) bag.push(item)
  item.qty += delta
  if (!item.qty) bag.splice(bag.indexOf(item),1)
}
const options = () => extras([['Открытка «Для тебя»', cardPrice]]) + btn('Добавить', 'add')
const shopTitle = document.title
const panel = $('#bouquet')


// The same scale for all three diameters. The photograph shows the composition.
function showSizes(){
  const [name,price]=products[$('#compare').selectedIndex]
  $('#sizeGuide').innerHTML=sizes.map(([size,factor],i)=>{
    const diameter=parseInt(size.split(' · ')[1])
    const r=diameter
    return `<button data-do="chooseSize:${i}" aria-label="${name}, ${size}, ${rub(Math.round(price*factor))}">
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="50" cy="50" r="${r}"/>
        <path d="M${50-r} 50h${2*r}m-5 -3 5 3 -5 3M${55-r} 47l-5 3 5 3"/>
      </svg><span>${size}</span><b>${rub(Math.round(price*factor))}</b>
    </button>`
  }).join('')
}
$('#compare').onchange=showSizes
showSizes()
let catalogButton
let requestedSize=0
actions.chooseSize = i=>{
  requestedSize=i
  actions.product($('#compare').selectedIndex)
}

actions.product = i=>{
  catalogButton=trigger
  location.hash='bouquet-'+i
}
function route() {
  const i = Number(location.hash.match(/^#bouquet-(\d+)$/)?.[1])
  const wasOpen = !panel.hidden
  panel.hidden = !products[i]
  document.title = shopTitle
  if (panel.hidden) {
    panel.onchange = null
    panel.replaceChildren()
    const anchor = document.getElementById(location.hash.slice(1))
    if (wasOpen && catalogButton?.isConnected && (!location.hash || (anchor===$('#catalog') && catalogButton.closest('#list')))) {
      catalogButton.focus({preventScroll:true})
      catalogButton.scrollIntoView({block:'center',behavior:'instant'})
    } else if (anchor) focusAt(anchor)
    return
  }
  const [name,price,composition] = products[i]
  document.title = name+' — Лепеста'
  panel.innerHTML = `<div class="still">${photo(i,composition)}
    <div class="postcard" aria-hidden="true">${blossom}Для тебя</div>
  </div><div>
    <a class="text-link" href="#catalog">Все букеты</a><h1 tabindex="-1">${name}</h1>
    <p>${composition}. Упаковка и лента включены.</p>
    <div id="sizes" role="group" aria-label="Диаметр букета">
      ${sizes.map(([size,factor],j)=>btn(`<span>${size}</span>${rub(Math.round(price*factor))}`,'size:'+j)).join('')}
    </div>
    <p id="vase" aria-live="polite"></p>${extras([['Открытка «Для тебя»',cardPrice]])}
    <div class="purchase">
      ${btn('В корзину','buy')}
      <div class="stepper" hidden>
        <button data-do="removeOne" aria-label="Убрать один букет">${icon('M4 12h16')}</button>
        <span role="status"></span>
        <button data-do="more" aria-label="Добавить ещё один букет">${icons.plus}</button>
      </div>
    </div>
    <button class="checkout text-link" data-do="cart" hidden></button>
    <p>Курьер по Екатеринбургу со следующего дня за ${rub(delivery)}. Самовывоз с Пионового, 12 бесплатно.</p>
    </div><aside><h2>Ещё в коллекции</h2><div class="picks">${favorites.filter(n=>n!==i).slice(0,2).map(n=>btn(photo(n,products[n][2])+products[n][0]+' · от '+rub(products[n][1]),'product:'+n)).join('')}</div></aside>`
  let currentSize
  const card = panel.querySelector('input')
  const buy = $('[data-do=buy]'), stepper = $('.stepper')
  function current(){
    const [size,factor] = sizes[currentSize]
    return selection(name+' '+size, Math.round(price*factor),card.checked)
  }
  panel.onchange = () => {
    const item = current()
    buy.hidden = !!item.qty
    stepper.hidden = !item.qty
    if (item.qty) {
      stepper.querySelector('span').innerHTML = icon('M4 12l5 5L20 6') +
        ' В корзине '+item.qty+' · '+amount(item.price*item.qty)
    } else buy.innerHTML = 'В корзину · '+amount(item.price)
    $('.checkout').hidden = !bag.length
    $('.checkout').textContent = 'Перейти в корзину' + (item.qty && bag.length===1 ? '' : ' · '+rub(subtotal()))
  }
  function change(delta) {
    const item = current()
    const first = !item.qty
    adjust(item,delta)
    count()
    if (!item.qty) buy.focus({preventScroll:true})
    else if (first) $('[data-do=more]').focus({preventScroll:true})
  }
  actions.buy = actions.more = () => change(1)
  actions.removeOne = () => change(-1)
  actions.size=j=>{
    if (currentSize===j) return
    currentSize=j
    pressChoice($('#sizes'),j)
    $('#vase').textContent=vases[j]
    panel.onchange()
  }
  actions.size(requestedSize)
  requestedSize=0
  scrollTo({top:0,behavior:'instant'})
  $('#bouquet h1').focus({preventScroll:true})
}
window.addEventListener('hashchange',route)
actions.custom = () => {
  modal(
    'Букет на заказ',
    `<label>Бюджет на цветы, ₽<input id="budget" type="number" min="2500" max="30000" step="100" value="${limits[$('#price').selectedIndex-1] || 5000}" required></label>${select('tone', 'Палитра', ['Пастельная', 'Яркая'])}<p id="suggest"></p><p>Самовывоз бесплатно. Курьер ещё ${rub(delivery)}.</p>${options()}`,
  )
  const budget = $('#budget')
  const suggest = () => {
    const valid = budget.validity.valid
    dialog.querySelector('[data-do=add]').disabled = !valid
    return ($('#suggest').textContent = valid
      ? ($('#tone').selectedIndex ? 'Коралловые розы' : 'Кремовые розы') +
        (budget.value >= 5000 ? ', гортензии и эвкалипт' : ' и зелень')
      : 'От 2 500 до 30 000 ₽ с шагом 100 ₽')
  }
  const current = () => selection(suggest()+' · '+rub(+budget.value),+budget.value,$('dialog input[type=checkbox]').checked)
  dialog.onchange = () => {
    const item = current()
    $('[data-do=add]').innerHTML = budget.validity.valid ? 'В корзину · '+amount(item.price) : 'Проверьте бюджет'
  }
  actions.add = () => {
    if (!budget.validity.valid) return
    adjust(current(),1)
    actions.cart()
  }
  budget.oninput = dialog.onchange
  dialog.onchange()
}
const subtotal = () => bag.reduce((sum,item)=>sum+item.price*item.qty,0)
const count = () => {
  try { localStorage.setItem(storageKey,JSON.stringify(bag)) } catch {}
  const qty = bag.reduce((sum, item) => sum + item.qty, 0)
  $('header button').innerHTML = '<span>Корзина (' + figure(qty) + ')</span>'
  panel.onchange?.()
}
function changeQuantity(i, delta) {
  const item = bag[i]
  const row = dialog.querySelectorAll('.item')[i]
  adjust(item,delta)
  if (item.qty > 0) {
    row.querySelector('.row > .figure').outerHTML = figure(item.qty)
    row.querySelector('b').innerHTML = amount(item.price * item.qty)
  } else {
    if (!bag.length) return actions.cart()
    row.remove()
    const rows = dialog.querySelectorAll('.item')
    rows.forEach((element, index) => {
      element.querySelector('[data-do^="minus:"]').dataset.do = 'minus:' + index
      element.querySelector('[data-do^="plus:"]').dataset.do = 'plus:' + index
    })
    rows[Math.min(i, rows.length - 1)].querySelector('button').focus({ preventScroll: true })
  }
  count()
  updateCart()
}
actions.plus = i => changeQuantity(i, 1)
actions.minus = i => changeQuantity(i, -1)
let method = 0,
  interval = 0,
  receiving = 0
function updateCart() {
    receiving = $('#receiving').selectedIndex
    method = $('#method').selectedIndex
    interval = $('#interval').selectedIndex
    $('.bill').innerHTML =
      'Итого ' + amount(subtotal() + (method ? 0 : delivery))
  }
actions.cart = () => {
  if (!dialog.open && trigger?.matches('.checkout')) {
    dialog.addEventListener('close',()=>{
      if (!panel.hidden && !bag.length) panel.querySelector('[data-do=buy]').focus({preventScroll:true})
    },{once:true})
  }
  count()
  if (!bag.length) return modal('Корзина пуста', `<a href="#catalog">Перейти к букетам ${icons.right}</a>`)
  modal(
    'Корзина',
    bag
      .map(
        ({ name, qty, price }, i) =>
          `<div class="item">${name}<div class="row">${btn('−', 'minus:' + i)}${figure(qty)}${btn('+', 'plus:' + i)}<b>${amount(price * qty)}</b></div></div>`,
      )
      .join('') +
      select('receiving','Дата получения', Array.from({length:7},(_,i)=>day(date(i+1)))) +
      select('method', 'Получение', [
        'Курьер · ' + rub(delivery),
        'Самовывоз · Пионовый, 12',
      ]) +
      select('interval', 'Интервал', windows) +
      '<div class="bill" aria-live="polite"></div>' +
      btn('Проверить заказ', 'review') +
      '<a href="#catalog">Продолжить покупки</a>',
  )
  dialog.querySelectorAll('.item').forEach((row,i)=>{
    const [minus,plus]=row.querySelectorAll('button')
    minus.setAttribute('aria-label','Уменьшить количество, '+bag[i].name)
    plus.setAttribute('aria-label','Увеличить количество, '+bag[i].name)
  })
  $('#receiving').selectedIndex = receiving
  $('#method').selectedIndex = method
  $('#interval').selectedIndex = interval
  dialog.onchange = updateCart
  updateCart()
  actions.review = () => {
    const summary = bag.map(x=>x.name+' × '+x.qty+' · '+rub(x.qty*x.price)).join('<br>') +
      `<p>${$('#method').value} · ${$('#receiving').value} · ${windows[interval]}</p>${$('.bill').textContent}`
    modal('Ваш заказ',summary+btn('Подтвердить заказ','order')+btn('Изменить','cart'))
    actions.order = () => {
      finish('Заказ собран',summary,'M16 27V14C-1 10 12 -3 16 11C20 -3 33 10 16 14C32 9 31 25 16 17C1 25 0 9 16 14M16 27Q17 21 25 21Q24 27 16 27')
      bag.length = 0
      count()
    }
  }
}


count()
route()
