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
main.innerHTML = `<div class="hero">
${header(tree + 'Тихолесье', { houses: 'Домики', rest: 'Чем заняться', faq: 'Вопросы', contact: 'Как добраться' }, `<a href="#search" class="cta">Выбрать даты ${icons.diagonal}</a>`)}
<div class="intro"><span><svg width="18" height="20" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 22S2 14 2 9a8 8 0 1 1 16 0q0 5-8 13Z"/><circle cx="10" cy="9" r="3"/></svg> Урал · 60 км от Екатеринбурга</span>
<h1>Глэмпинг<br>у тихого озера</h1>
<p>Три домика среди сосен, горячий чан<br>и свой выход к воде</p></div>
<div class="slides"><span id="counter">01 / 04</span><button aria-label="Предыдущий кадр" data-do="slide:-1">${icons.left}</button><button aria-label="Следующий кадр" data-do="slide:1">${icons.right}</button></div>
<form id="search">${field('arrival', 'Заезд', firstOffset)}${field('departure', 'Выезд', firstOffset + 2)}${select('guests', 'Гости', ['1 гость', '2 гостя', '3 гостя', '4 гостя', '5 гостей', '6 гостей'], '2 гостя')}<button>Найти домик ${icons.right}</button></form></div>
<section id="houses"><div class="row"><h2>Наши домики</h2></div><p id="result" aria-live="polite"></p><div class="grid" id="cards"></div></section>
<section class="feature split"><div><h2>Выходные у воды</h2><p>Две ночи с пятницы по воскресенье для двоих. Выберите заезд, чтобы сравнить свободные дома и цены.</p></div><div id="weekends"></div></section>
<section class="split" id="rest"><picture class="scene">${photo(3, 'Чан на террасе у леса')}</picture><div><h2>Время для себя</h2><p>Днём исследуйте лесные тропы, а к закату попросите растопить чан. Добавьте услуги при выборе домика.</p>${services.map(([t, p]) => `<p class="row">${t}<b>${rub(p)}</b></p>`).join('')}</div></section>
<section class="split"><h2>Что взять с собой</h2><div><p>Захватите продукты для завтрака, уголь для мангала и удобную обувь для леса. Для чана пригодятся купальник и шлёпанцы.</p><p>Постельное бельё, полотенца, посуду и дрова оставим в доме.</p></div></section>
<section><h2>Сколько стоит ночь</h2><p>Летний тариф действует с июня по август. При переходе между сезонами считаем каждую ночь отдельно.</p>${houses.map(([name,,rate])=>`<details><summary>${name}</summary><p>Сентябрь — май · ${rub(rate)}<br>Июнь — август · ${rub(Math.round(rate*season.factor))}</p></details>`).join('')}</section>
<section class="feature split"><h2>В день заезда</h2><div><h3>С 15:00</h3><p>Оставьте машину у въезда. Ключ и тележку для вещей можно взять в домике у ворот.</p><h3>До 12:00</h3><p>В день выезда верните ключ у ворот. После этого можно остаться на прогулку у озера.</p><a class="cta" href="#search">Выбрать даты</a></div></section>
${footer(
  'Как добраться',
  [
    [
      'Что есть в каждом доме?',
      'Кухня, душ, полотенца, отопление, своя терраса и мангал. Дрова включены.',
    ],
    [
      'Во сколько заезд и выезд?',
      'Заезд с 15:00, выезд до 12:00. С 22:00 на территории тихие часы.',
    ],
    [
      'Как рассчитывается цена?',
      'С июня по август каждая ночь дороже на 20%. Услуги оплачиваются один раз за выбранный сеанс.',
    ],
    [
      'Можно ли с собакой?',
      'Да, с одной собакой до 10 кг без доплаты. На прогулках нужен поводок.',
    ],
  ],
  'Свердловская область, посёлок Тихий Бор, Озёрная, 3. Из Екатеринбурга по Режевскому тракту до 55-го км, затем 5 км направо по указателям к озеру. Парковка у въезда.',
)}`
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
  $('#counter').textContent = '0' + (slide + 1) + ' / 04'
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
    ? `${day(start.value)} — ${day(end.value)} · Ночей: ${nights} · Гостей: ${count}`
    : ''
  const cards = houses
      .map((house, i) => {
        const [name, max, rate, desc] = house
        if (detail && i !== houseIndex) return ''
        if (filtered && !fitsStay(house, days, count))
          return ''
        const price = Math.round(rate * (nights - peak + peak * season.factor))
        actions['house' + i] = () => {
          if (!filtered) {
            location.href = href
            return
          }
          const info = `${name} · ${$('#result').textContent}`
          modal(
            name,
            `${photo(i, name)}<p>${desc} Кухня, душ, мангал.</p>${info}<p>Проживание · ${rub(price)}<br>Летних ночей (+20%): ${peak}</p>${extras(services)}<div class="bill" aria-live="polite"></div>${btn('Подтвердить', 'book')}`,
          )
          const update = () => ($('.bill').innerHTML = 'Итого ' + amount(price + extraCost()))
          dialog.onchange = update
          update()
          actions.book = () => {
            dialog.onchange = null
            success(info + extraText() + '<p>' + $('.bill').textContent + '</p>')
          }
        }
        const href = 'forest-' + i + '.html?' + stayQuery()
        if (detail) return filtered ? btn('Выбрать за ' + rub(price), 'house'+i) : ''
        return `<article data-key="${i}"><a href="${href}">${photo(i,name)}</a><h3><a href="${href}">${name}</a></h3><b>До ${max} гостей · от ${rub(rate)} / ночь</b><p>${desc}</p>${btn(filtered ? 'Выбрать за ' + rub(price) : 'О домике и ценах', 'house' + i)}</article>`
      })
      .join('')
  if (cards || (detail && !filtered)) return results($('#cards'), cards)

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
  $('#houses').scrollIntoView()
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
function openHouse() {
  const [name,max,rate,desc] = houses[houseIndex]
  const head = $('header')
  main.classList.add('inside')
  main.prepend(head)
  $('.hero').remove()
  head.insertAdjacentHTML('afterend', `<section class="split">
    ${photo(houseIndex,name)}<div><a class="back" href="index.html#houses">Все домики</a>
    <h1>${name}</h1><b>До ${max} гостей · от ${rub(rate)} за ночь</b><p>${desc}</p>
    <p>В доме есть кухня, душ и отопление. На своей террасе можно приготовить ужин на мангале.</p>
    <a class="cta" href="#houses">Рассчитать проживание</a></div></section>`)
  $('#houses h2').textContent = 'Даты и стоимость'
  $('#result').before(form)
  form.querySelector('button').textContent = 'Рассчитать'
  $('nav a').href = 'index.html#houses'
  $('.brand').href = 'index.html'
  $('#weekends').closest('section').remove()
}

if (detail) openHouse()
const params = new URLSearchParams(location.search)
if (params.has('arrival')) {
  const arrival = params.get('arrival')
  const departure = params.get('departure')
  if (arrival >= start.min && departure <= end.max && departure > arrival &&
      [arrival,departure].every(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)))) {
    start.value = arrival
    end.value = departure
  }
  $('#guests').selectedIndex = Number(params.get('guests'))
  if ($('#guests').selectedIndex < 0) $('#guests').selectedIndex = 1
}
search((detail || params.has('arrival')) && form.checkValidity() && end.value > start.value)
