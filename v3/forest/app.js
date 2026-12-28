const tree =
  '<svg width="40" height="44" viewBox="0 0 42 46" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M21 43V3M14 13l7-10 7 10M10 22l11-12 11 12M6 31l15-14 15 14M2 40l19-16 19 16M11 40l10-9 10 9"/></svg>'
const houseIndex = Number(document.body.dataset.page)
const detail = Number.isInteger(houseIndex)
const inventory = detail ? [houses[houseIndex]] : houses
const nightMs = 86400000
function stayDays(arrival, nights) {
  return Array.from({ length: nights }, (_, i) => new Date(arrival + i * nightMs))
}
function fitsStay(house, days, guests) {
  return guests <= house[1] && days.every(d => ![house[4], unavailable].includes(d.getUTCDate()))
}
function nextStay(from, nights, guests, limit) {
  for (let arrival = from; arrival + nights * nightMs <= limit; arrival += nightMs) {
    const days = stayDays(arrival, nights)
    if (inventory.some(house => fitsStay(house, days, guests))) return arrival
  }
  return null
}
const firstStay = nextStay(Date.parse(date(1)), 2, 2, Date.parse(date(365)))
const firstOffset = firstStay === null ? 1 : (firstStay - Date.parse(date())) / nightMs
const field = (id, label, i) =>
  `<label>${label}<input required type="date" id="${id}" min="${date()}" max="${date(365)}" value="${date(i)}"></label>`

const gallery = i => `<div class="gallery">
  <button class="zoom" data-do="zoom:${i}" aria-label="Увеличить фото дома «${houses[i][0]}»">
    ${photo(i, 'Дом «'+houses[i][0]+'» снаружи')}
    ${icon('M10 4H4v6M14 4h6v6M4 14v6h6M20 14v6h-6')}
  </button>
  <div>${btn('Снаружи','outside:'+i)}${btn('Внутри','inside:'+i)}</div>
</div>`
const searchForm = `<form id="search">
  ${field('arrival','Заезд',firstOffset)}${field('departure','Выезд',firstOffset+2)}
  ${select('guests','Гости',['1 гость','2 гостя','3 гостя','4 гостя','5 гостей','6 гостей'],'2 гостя')}
  <button>${detail?'Пересчитать':'Найти домик'}</button>
</form>`
const head = header(tree+'Тихолесье', {
  houses:'Домики',rest:'Чем заняться',faq:'О заезде',contact:'Как добраться'
},btn('Календарь цен','calendar'))
const house = houses[houseIndex]
main.innerHTML = (detail ? head + `
  <section class="split property" data-house="${houseIndex}">
    ${gallery(houseIndex)}
    <div><a class="back" href="index.html#houses">Все домики</a>
    <h1>${house[0]}</h1><b>До ${house[1]} гостей · от ${rub(house[2])} за ночь</b>
    <p>${house[3]} В доме есть кухня, душ и отопление. На террасе стоит мангал.</p>
    <a class="cta" href="#houses">Выбрать даты</a></div>
  </section>` : `
  <div class="hero">${head}
    <div class="intro"><h1>Глэмпинг<br>у тихого озера</h1>
    <p>Три домика среди сосен в 60 км от Екатеринбурга</p></div>
    <div class="slides"><span id="counter" aria-live="polite">Вид с озера</span>
      <button aria-label="Предыдущий кадр" data-do="slide:-1">${icons.left}</button>
      <button aria-label="Следующий кадр" data-do="slide:1">${icons.right}</button>
    </div>${searchForm}
  </div>`) + `
<section id="houses">
  <h2>${detail?'Даты и стоимость':'Домики у озера'}</h2>
  ${detail?searchForm:''}
  <div class="row"><span id="result" aria-live="polite"></span>${btn('Сравнить даты','calendar','text-link')}</div>
  <div id="cards"></div>
</section>
<section class="weekend"><h2>С пятницы по воскресенье</h2>
  <p>Две ночи для двоих. Выберите пятницу, чтобы узнать стоимость выходных.</p><div id="weekends"></div>
</section>
<section class="split" id="rest">${photo(3,'Чан у дома')}
  <div><h2>После прогулки</h2><p>К вечеру растопим чан или подготовим баню у воды. Услуги можно добавить при выборе домика.</p>
  ${services.map(([t,p])=>`<div class="rate">${t}<b>${rub(p)}</b></div>`).join('')}</div>
</section>
<section class="seasons"><h2>Стоимость ночи</h2>
  <div class="season-row"><span>Дом</span><span>Сентябрь — май</span><span>Июнь — август</span></div>
  ${inventory.map(([name,,price])=>`<div class="season-row"><b>${name}</b>
    <span>${rub(price)}</span><span>${rub(Math.round(price*season.factor))}</span></div>`).join('')}
  <p>Если даты попали в разные сезоны, считаем каждую ночь по её тарифу.</p>
  ${btn('Проверить даты в календаре','calendar','text-link')}
</section>
<section class="split" id="faq"><div><h2>Заезд и выезд</h2>
  <p>С 15:00 заберите ключ и тележку для вещей в домике у ворот. В день отъезда верните ключ до 12:00.</p>
  <p>С 22:00 на территории тихие часы.</p></div>
  <div>${questions([
    ['Что взять с собой?', 'Продукты, уголь для мангала и удобную обувь для леса. Для чана пригодятся купальник и шлёпанцы.'],
    ['Что уже есть в домике?', 'Посуда, постельное бельё, полотенца и дрова. В каждом доме есть душ и кухня.'],
    ['Можно ли с собакой?', 'Можно с одной собакой весом до 10 кг без доплаты. На прогулках нужен поводок.'],
  ])}</div>
</section>
<section id="contact"><h2>Как добраться</h2><b>Свердловская область, Тихий Бор, Озёрная, 3</b>
  <p>Из Екатеринбурга по Режевскому тракту до 55-го км, затем 5 км направо по указателям к озеру. Парковка у въезда.</p>
  <a href="#search">Вернуться к выбору дат</a></section><footer>${demo}</footer>`

function view(i, inside) {
  const box = $('[data-house="'+i+'"] .gallery')
  const img = box.querySelector('img')
  img.src = (inside?'inside':'')+i+'.webp'
  img.alt = houses[i][0]+(inside?' изнутри':' снаружи')
  for (const button of box.querySelectorAll('button'))
    button.setAttribute('aria-pressed',button.dataset.do.startsWith(inside?'inside':'outside'))
  reveal(img)
}
actions.inside = i=>view(i,true)
actions.outside = i=>view(i,false)
actions.zoom = i=>{
  const image = trigger.querySelector('img')
  modal(houses[i][0],`<img class="enlarged" src="${image.getAttribute('src')}" alt="${image.alt}">`)
}
if (detail) {
  main.classList.add('inside')
  $('nav a').href='index.html#houses'
  $('.brand').href='index.html'
  view(houseIndex,true)
}
const frames = ['Вид с озера', 'Плёс', 'Крона', 'Чан у леса']
const slides = ['hero', 1, 2, 3]
let slide = 0, displayed = 0
actions.slide = async (n) => {
  slide = (slide + n + slides.length) % slides.length
  const next = slide
  const image = new Image()
  image.src = slides[next] + '.webp'
  try {
    await image.decode()
  } catch {
    if (slide === next) slide = displayed
    return
  }
  if (next !== slide || next === displayed) return
  const hero = $('.hero')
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
  hero.style.setProperty('--image', 'url(' + slides[next] + '.webp)')
  displayed = next
  $('#counter').textContent = frames[slide]
}
const form = $('#search'),
  start = $('#arrival'),
  end = $('#departure')
function search(filtered) {
  if (detail && filtered) {
    $('.back').href = $('nav a').href = 'index.html?' + stayQuery() + '#houses'
  }
  const nights = filtered ? (end.valueAsNumber - start.valueAsNumber) / nightMs : 0
  const count = parseInt($('#guests').value)
  const days = stayDays(start.valueAsNumber, nights)
  const peak = days.filter((d) => season.months.includes(d.getUTCMonth() + 1)).length
  $('#result').textContent = filtered
    ? `${day(start.value)} — ${day(end.value)} · Ночей — ${nights} · Гостей — ${count}`
    : ''
  const cards = houses
      .map((house, i) => {
        const [name, max, rate, desc] = house
        if (detail && i !== houseIndex) return ''
        if (filtered && !fitsStay(house, days, count))
          return ''
        const price = days.reduce((sum,d)=>sum+nightly(house,d),0)
        actions['house' + i] = () => {
          if (!filtered) {
            location.href = href
            return
          }

          const info = name+' · '+$('#result').textContent
          const line = (n,price,title)=>n?`<div class="rate">${title} · ${n} × ${rub(price)}<b>${rub(n*price)}</b></div>`:''
          modal(name,`<p>${$('#result').textContent}</p>
            ${line(nights-peak,rate,'Обычный тариф')}
            ${line(peak,Math.round(rate*season.factor),'Летний тариф')}
            <h3>Добавить к отдыху</h3>${extras(services)}
            <div class="pay"><div class="bill" aria-live="polite"></div>${btn('Подтвердить','book')}</div>`)
          dialog.onchange = () => $('.bill').innerHTML='Итого '+amount(price+extraCost())
          dialog.onchange()
          actions.book = () => finish('Ваша бронь',info+extraText()+'<p>'+$('.bill').textContent+'</p>',
            'M2 25L16 4L30 25M7 25V18M25 25V18M4 28H28M13 28V18H19V28')
        }
        const href = 'forest-'+i+'.html?'+stayQuery()
        const action = btn(filtered?'Выбрать за '+rub(price):'О домике и ценах','house'+i)
        if (detail) return filtered ? action : ''
        return `<article data-key="${i}" data-house="${i}">
          ${gallery(i)}
          <h3><a href="${href}">${name}</a></h3>
          <b>До ${max} гостей · от ${rub(rate)} за ночь</b><p>${desc}</p>
          ${action}</article>`
      }).join('')
  if(cards || (detail && !filtered)) {
    results($('#cards'),cards)
    for (const button of document.querySelectorAll('#cards [data-do^="outside:"]'))
      button.setAttribute('aria-pressed','true')
    return
  }
  if (detail && count > houses[houseIndex][1])
    return results($('#cards'), '<p>Для этой компании нужен дом побольше. <a href="index.html?'+stayQuery()+'#houses"><u>Посмотреть другие дома</u></a></p>')
  const next = nextStay(start.valueAsNumber + nightMs, nights, count, Date.parse(end.max))
  let suggestion = ''
  if (next !== null) {
    const departure = next + nights * nightMs
    const format = ms => day(new Date(ms).toISOString().slice(0, 10))
    suggestion = btn(`Показать дома на ${format(next)} — ${format(departure)}`, 'nextStay')
    actions.nextStay = () => {
      start.valueAsNumber = next
      end.valueAsNumber = departure
      form.requestSubmit()
    }
  }
  results($('#cards'), `<div style="grid-column:1/-1">
    <p>Свободных домиков нет. <a href="#search"><u>Изменить даты или число гостей</u></a></p>
    ${suggestion}</div>`)

}
form.oninput = () => {
  end.setCustomValidity('')
  $('#result').textContent = ''
  if (detail) return results($('#cards'), '')
  search(false)
}
form.onsubmit = (e) => {
  e.preventDefault()
  if (end.value <= start.value) {
    end.setCustomValidity('Выезд должен быть позже заезда')
    end.reportValidity()
    return
  }
  search(true)
  focusAt($('#houses'))
}
$('#weekends').innerHTML = weekendOffsets.map((n,i) => {
  const days = stayDays(Date.parse(date(n)), 2)
  const available = inventory.some(h => fitsStay(h, days, 2))
  return available ? btn(day(date(n)), 'weekend:'+i) : '<button disabled>'+day(date(n))+' · занято</button>'
}).join('')
actions.weekend = i => {
  start.value = date(weekendOffsets[i])
  end.value = date(weekendOffsets[i]+2)
  end.setCustomValidity('')
  $('#guests').selectedIndex = 1
  form.requestSubmit()
}

function stayQuery() {
  return new URLSearchParams({arrival:start.value, departure:end.value, guests:$('#guests').selectedIndex})
}

function nightly(house, d) {
  return Math.round(house[2]*(season.months.includes(d.getUTCMonth()+1)?season.factor:1))
}
// Each date starts a stay of the selected length. Checkout may be on a closed day.
actions.calendar = () => {
  const count = parseInt($('#guests').value)
  const nights = form.checkValidity() && end.value>start.value ? (end.valueAsNumber-start.valueAsNumber)/nightMs : 2
  const from = Date.parse(date()), limit = Date.parse(end.max)
  const monthOf = d=>d.getUTCFullYear()*12+d.getUTCMonth()
  let month = monthOf(new Date(start.validity.valid?start.value:date()))
  modal('Календарь цен',`<p>Гостей — ${count}. Ночей — ${nights}. Под датой заезда указана минимальная цена в рублях за весь срок.</p>
    <div class="row"><button aria-label="Предыдущий месяц" data-do="month:-1">${icons.left}</button>
    <b id="month" aria-live="polite"></b><button aria-label="Следующий месяц" data-do="month:1">${icons.right}</button></div>
    <div id="dates"></div><p id="availability" role="status"></p>`)
  const gridBox = $('#dates')
  const format = ms => day(new Date(ms).toISOString().slice(0,10))
  let hint
  function preview(ms){
    const checkout = ms+nights*nightMs
    for (const cell of gridBox.querySelectorAll('button')){
      const offset = (Number(cell.dataset.do.split(':')[1])-ms)/nightMs
      cell.classList.toggle('arrival',offset===0)
      cell.classList.toggle('overnight',offset>0 && offset<nights)
      cell.classList.toggle('departure',offset===nights)
      cell.style.setProperty('--delay',Math.min(5,Math.max(0,offset || 0))*22+'ms')
    }
    $('#availability').textContent = ms ? 'Заезд '+format(ms)+' · Выезд '+format(checkout) : hint
  }
  const restore = ()=>{
    const chosen = gridBox.querySelector('[data-do="arrival:'+start.valueAsNumber+'"]:enabled')
    preview(chosen ? start.valueAsNumber : NaN)
  }
  const previewCell = target=>{
    const cell = target.closest('button:enabled')
    if (cell) preview(Number(cell.dataset.do.split(':')[1]))
    else restore()
  }
  gridBox.addEventListener('focusin',e=>previewCell(e.target))
  gridBox.addEventListener('focusout',restore)
  gridBox.addEventListener('pointerover',e=>previewCell(e.target))
  gridBox.onpointerleave = () => {
    if (gridBox.contains(document.activeElement)) previewCell(document.activeElement)
    else restore()
  }
  actions.month = delta=>{
    month += delta
    const first = new Date(Date.UTC(Math.floor(month/12),month%12,1))
    $('#month').textContent=first.toLocaleDateString('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'})
    $('[data-do="month:-1"]').disabled=month<=monthOf(new Date(from))
    $('[data-do="month:1"]').disabled=month>=monthOf(new Date(limit))
    let grid = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>'<span>'+d+'</span>').join('')
    grid += '<span></span>'.repeat((first.getUTCDay()+6)%7)
    let available = 0
    for(let ms=+first;monthOf(new Date(ms))===month;ms+=nightMs){
      const days = stayDays(ms,nights)
      const prices = ms<from || ms+nights*nightMs>limit ? [] : inventory.filter(h=>fitsStay(h,days,count))
        .map(h=>days.reduce((sum,d)=>sum+nightly(h,d),0))
      if (prices.length) available++
      const price = prices.length ? rub(Math.min(...prices)) : 'Занято'
      grid += `<button ${prices.length?'':'disabled'} data-do="arrival:${ms}" aria-label="${day(new Date(ms).toISOString().slice(0,10))}, ${price}">${new Date(ms).getUTCDate()}<small>${prices.length?Math.min(...prices):'—'}</small></button>`
    }
    gridBox.innerHTML=grid
    hint = available?'Цены в рублях. Прочерк — нет заезда.':'Нет свободных дат. Попробуйте другой месяц, срок или число гостей.'
    restore()
    if(delta && document.activeElement===document.body) $('#dates button:enabled')?.focus()
  }
  actions.arrival = ms=>{
    dialog.close()
    start.valueAsNumber=ms
    end.valueAsNumber=ms+nights*nightMs
    end.setCustomValidity('')
    form.requestSubmit()
  }
  actions.month(0)
}
const params = new URLSearchParams(location.search)
if (params.has('arrival')) {
  const arrival = params.get('arrival')
  const departure = params.get('departure')
  if (arrival >= start.min && departure <= end.max && departure > arrival &&
      [arrival,departure].every(d => /^\d{4}-\d{2}-\d{2}$/.test(d) &&
        Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d)) {
    start.value = arrival
    end.value = departure
  }
  const guestIndex = params.get('guests')
  if (/^[0-5]$/.test(guestIndex)) $('#guests').selectedIndex = Number(guestIndex)
}
search((detail || params.has('arrival')) && form.checkValidity() && end.value > start.value)
