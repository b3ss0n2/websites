const blossom = icon('M12 2v20M2 12h20M5 5l14 14M19 5 5 19', 2.6)
const wordmark = `лепеста${blossom}`
const storageKey = 'lepesta-v2'
const bag = []
try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (Array.isArray(saved)) bag.push(...saved.filter(item =>
    typeof item?.name === 'string' && !/[<>&]/.test(item.name) &&
    Number.isSafeInteger(item.price) && item.price > 0 &&
    Number.isSafeInteger(item.qty) && item.qty > 0))
} catch { /* Storage can be disabled for local files. */ }
const unique = (i) => [...new Set(products.map((p) => p[i]))]
main.innerHTML = `<div class="strip">Екатеринбург &nbsp; ${blossom} &nbsp; Доставка по городу каждый день</div>
${header(wordmark, { catalog: 'Букеты', custom: 'На заказ', delivery: 'Доставка' }, btn('Корзина (0)', 'cart'))}
<section id="bouquet" class="split" hidden></section><div class="cover"><img src="0.webp" alt="Пионы"><div><small>КОЛЛЕКЦИЯ &nbsp; № 01</small><h1>Цветы<br><i>с чувством</i></h1><a class="cta" href="#catalog">Выбрать букет ${icons.down}</a></div><img src="4.webp" alt="Тюльпаны и ранункулюсы"></div>
<section id="catalog"><h2>Коллекция букетов</h2>
<div class="filters">${select('price', 'Стоимость', ['Все', ...limits.map((l) => 'До ' + rub(l))])}${select('event', 'Повод', ['Все', ...unique(3)])}${select('type', 'Категория', ['Все', ...unique(4)])}${select('sort','Сортировка',['По умолчанию','Сначала дешевле','Сначала дороже'])}${btn('Сбросить', 'reset')}</div>
<div class="grid" id="list"></div></section>
<section class="split feature"><div><h2>Выбор недели</h2><p>Три популярных букета. Выберите любимый цветок, чтобы посмотреть размеры и добавить открытку.</p></div><div class="picks">${favorites.map(i=>btn(photo(i,products[i][2])+products[i][0],'product:'+i)).join('')}</div></section>
<section class="split"><div><h2>Под вашу вазу</h2><p>Размер указывает примерный диаметр букета по бутонам. Чтобы сравнить цены, выберите состав.</p>${select('compare','Букет',products.map(p=>p[0]))}</div><div id="sizeGuide" aria-live="polite"></div></section>
<section id="custom"><small>Букет по вашему бюджету</small><h2>Доверьтесь флористу</h2><p>Вы выбираете сумму и оттенки. Мы соберём букет из сезонных цветов.</p>${btn('Подобрать состав' + icons.diagonal, 'custom')}</section>
<section class="split" id="delivery"><div><h2>Доставка и самовывоз</h2><p>Курьер по Екатеринбургу · ${rub(delivery)}<br>Самовывоз из студии · бесплатно</p><p>Пионовый переулок, 12</p></div><div><h3>Время на выбор</h3><p>${windows.join('<br>')}</p>${btn('Открыть корзину','cart')}</div></section>
<section class="split feature"><div><picture class="scene">${photo(5,'Букет с белыми розами и ромашками')}</picture></div><div><h2>Первые минуты дома</h2><p>Освободите стебли от бумаги и уберите листья, которые окажутся под водой. Обновите срез на пару сантиметров и сразу поставьте букет в чистую прохладную воду.</p><p>На ночь выберите место подальше от фруктов и прямого тепла.</p></div></section>
${footer(
  wordmark,
  [
    [
      'Когда привезут букет?',
      `Со следующего дня в выбранный интервал. По Екатеринбургу — ${rub(delivery)}, самовывоз из студии бесплатно.`,
    ],
    [
      'Как сохранить свежесть?',
      'Снимите упаковку, обновите срезы и поставьте цветы в чистую вазу. Меняйте воду каждый день, держите вдали от батарей.',
    ],
    [
      'Что входит в стоимость?',
      'Упаковка, лента и памятка по уходу. За открытку с надписью «Для тебя» доплата ' +
        rub(cardPrice) +
        '.',
    ],
  ],
  'Екатеринбург, Пионовый переулок, 12 · 10:00 – 19:00',
)}`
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
        return `<article data-key="${i}"><button data-do="product:${i}">${photo(i, t)}${favorites.includes(i) ? '<small>Популярное</small>' : ''}<span class="row">${t}<b>от ${rub(p)} ${icons.plus}</b></span></button></article>`
      })
      .join('') || '<p>Совпадений нет. Измените фильтры или закажите букет по бюджету.</p>'
  )
}
$('.filters').onchange = catalog
actions.reset = () => {
  document.querySelectorAll('.filters select').forEach((e) => (e.selectedIndex = 0))
  catalog()
}
catalog()
function configure(getItem, panel = dialog) {
  const card = panel.querySelector('input[type=checkbox]')
  const current = () => {
    const [title, price] = getItem()
    return [title + (card.checked ? ' + открытка' : ''), price + (card.checked ? cardPrice : 0)]
  }
  const update = () => {
    const button = panel.querySelector('[data-do=add],[data-do=buy]')
    const total = current()[1]
    button.innerHTML = button.disabled ? 'Проверьте бюджет' : 'В корзину · ' + amount(total)
  }
  panel.onchange = update
  update()
  actions[panel === dialog ? "add" : "buy"] = () => {
    const [name, price] = current(),
      item = bag.find((x) => x.name === name && x.price === price)
    if (item) item.qty++
    else bag.push({ name, price, qty: 1 })
    actions.cart()
  }
}
const options = () => extras([['Открытка «Для тебя»', cardPrice]]) + btn('Добавить', 'add')
const shopTitle = document.title
const panel = $('#bouquet')
actions.product = i => { location.hash = 'bouquet-' + i }
function route() {
  const i = Number(location.hash.match(/^#bouquet-(\d+)$/)?.[1])
  panel.hidden = !products[i]
  document.title = shopTitle
  if (panel.hidden) {
    panel.replaceChildren()
    const anchor = document.getElementById(location.hash.slice(1))
    if (anchor) anchor.scrollIntoView()
    return
  }
  const [name,price,composition] = products[i]
  document.title = name + ' — Лепеста'
  panel.innerHTML = `${photo(i,composition)}<div>
    <a href="#catalog">Все букеты</a><h1 tabindex="-1">${name}</h1>
    <p>${composition}. Упаковка и лента включены.</p>
    ${select('size','Диаметр букета',sizes.map(([size,factor])=>size+' · '+rub(Math.round(price*factor))))}
    <p id="vase"></p>${extras([['Открытка «Для тебя»',cardPrice]])}
    ${btn('В корзину','buy')}
    <p>Доставка по Екатеринбургу со следующего дня за ${rub(delivery)}. Самовывоз с Пионового, 12 бесплатно.</p>
    </div>`
  configure(()=>{
    const j = $('#size').selectedIndex
    $('#vase').textContent = vases[j]
    return [name+' '+sizes[j][0],Math.round(price*sizes[j][1])]
  },panel)
  scrollTo({top:0,behavior:'instant'})
  $('#bouquet h1').focus({preventScroll:true})
}
window.addEventListener('hashchange',route)
actions.custom = () => {
  modal(
    'Букет на заказ',
    `<label>Бюджет на цветы, ₽<input id="budget" type="number" min="2500" max="30000" step="100" value="5000" required></label>${select('tone', 'Палитра', ['Пастельная', 'Яркая'])}<p id="suggest"></p>${options()}`,
  )
  const budget = $('#budget')
  const suggest = () => {
    const valid = budget.validity.valid
    dialog.querySelector('[data-do=add],[data-do=buy]').disabled = !valid
    return ($('#suggest').textContent = valid
      ? ($('#tone').selectedIndex ? 'Коралловые розы' : 'Кремовые розы') +
        (budget.value >= 5000 ? ', гортензии и эвкалипт' : ' и зелень')
      : 'От 2 500 до 30 000 ₽ с шагом 100 ₽')
  }
  configure(() => [suggest() + ' · ' + rub(+budget.value), +budget.value])
  budget.oninput = dialog.onchange
}
const count = () => {
  try { localStorage.setItem(storageKey,JSON.stringify(bag)) } catch {}
  const qty = bag.reduce((sum, item) => sum + item.qty, 0)
  $('header button').innerHTML = '<span>Корзина (' + figure(qty) + ')</span>'
}
function changeQuantity(i, delta) {
  const item = bag[i]
  const row = dialog.querySelectorAll('.item')[i]
  item.qty += delta
  if (item.qty > 0) {
    row.querySelector('.row > .figure').outerHTML = figure(item.qty)
    row.querySelector('b').innerHTML = amount(item.price * item.qty)
  } else {
    bag.splice(i, 1)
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
      'Итого ' + amount(bag.reduce((s, x) => s + x.qty * x.price, 0) + (method ? 0 : delivery))
  }
actions.cart = () => {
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
      success(summary)
      bag.length = 0
      count()
    }
  }
}

function showSizes() {
  const [,price] = products[$('#compare').selectedIndex]
  $('#sizeGuide').innerHTML = sizes.map(([size,factor],i)=>
    `<p><b>${size} · ${rub(Math.round(price*factor))}</b><br>${vases[i]}</p>`).join('')
}
$('#compare').onchange = showSizes
showSizes()

count()
route()
