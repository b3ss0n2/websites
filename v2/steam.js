const steamMark = icon('M6 13C9 10 3 8 6 4M12 12C15 9 9 7 12 2M18 13C21 10 15 8 18 4M4 14C-3 21 27 21 20 14M3 18Q12 25 21 18', 1.4)
main.innerHTML =
  header(
    'ЖАРЪ',
    { rooms: 'Банные дома', ritual: 'Ритуалы', gift: 'Сертификаты', rules: 'Правила' },
    btn('Забронировать', 'calculate'),
  ) +
  `
<section class="hero split"><div><small>ЕКАТЕРИНБУРГ &nbsp; / &nbsp; БАННЫЙ КЛУБ</small>
<h1>Искусство<br><em>русской</em><br>бани</h1>
<p>Приватные банные дома на дровах.<br>Для двоих и компаний до 10 человек.</p>
${btn('Рассчитать стоимость' + icons.diagonal, 'calculate')}</div>
<div class="arch"><img src="0.webp" alt="Каменка и деревянное ведро в парной"><span>от ${rub(rooms[0][2])}<br>за час</span></div></section>
<section id="rooms"><small>ВЫБОР ПРОСТРАНСТВА</small><h2>Банные дома</h2><div class="grid">${rooms.map(([t, max, p, d], i) => `<article><picture class="scene">${photo(i + 1, t)}</picture><h3>${t}</h3>До ${max} гостей · ${rub(p)} / ч<p>${d}</p>${btn('Выбрать время' + icons.diagonal, 'reserve:' + i)}</article>`).join('')}</div></section>
<section id="calculator"><h2>Стоимость сеанса</h2><div id="quote"></div></section>
<section id="ritual" class="split"><div><small>ДОПОЛНИТЕЛЬНО</small><h2>Ритуалы</h2><p>Стоимость за сеанс для одного гостя, чан — для всей компании. Время ритуалов входит в аренду.</p></div><div>${rituals.map(([t, p]) => `<p class="row">${t}<b>${rub(p)}</b></p>`).join('')}</div></section>
<section class="feature split"><div><h2>Готовые сеансы</h2><p>Начните с одного из вариантов. Время и услуги можно изменить при бронировании.</p></div><div>${packages.map(([title,r,n,h,x],i)=>`<details><summary>${title} · ${rub(rooms[r][2]*h+rituals[x][1])}</summary><p>${rooms[r][0]} · Гостей — ${n} · ${h} ч<br>${rituals[x][0]}</p>${btn('Проверить время','bundle:'+i)}</details>`).join('')}</div></section>
<section id="gift" class="split"><div class="voucher">ЖАРЪ <span>${steamMark}</span><small>ПОДАРОЧНЫЙ СЕРТИФИКАТ</small></div><div><h2>Подарите тепло</h2><p>Электронный сертификат на аренду или ритуалы. Действует год.</p>${btn('Выбрать номинал', 'gift')}</div></section>
<section class="split"><h2>Входит в аренду</h2><div><p>Банный дом и терраса на время сеанса остаются только за вашей компанией. К приезду затопим печь, заварим травяной чай и подготовим по комплекту белья для каждого гостя.</p><p>Цена за дом фиксированная в пределах его вместимости.</p></div></section>
<section class="feature split" id="rules"><h2>Перед визитом</h2><div><p>Приходите за 10 минут до начала. Оставьте обувь в прихожей и переоденьтесь в чистые тапочки.</p><p>На переодевание и душ оставьте последние 15 минут аренды. Последний сеанс заканчивается в 22:00.</p>${btn('Выбрать сеанс','calculate')}</div></section>
${footer(
  'ЖАРЪ',
  [
    ['Что взять с собой?', 'Возьмите тапочки. Простыни, полотенца и травяной чай уже включены.'],
    [
      'Как долго можно париться?',
      'Аренда от двух до четырёх часов. Время на переодевание входит в сеанс.',
    ],
    ['Можно со своей едой?', 'Да, для закусок есть посуда. Алкоголь и стекло в парной запрещены.'],
  ],
  'Екатеринбург, Кедровый проезд, 7 · Ежедневно с 10:00 до 22:00',
)}`
actions.gift = () => {
  modal('Сертификат', select('amount', 'Номинал', gifts.map(rub)) + btn('Оформить', 'issue'))
  actions.issue = () => success('Сертификат на ' + $('#amount').value)
}
function freeTimes(value, index, hours) {
  const num = Number(value.slice(-2))
  if (!num || num === closed) return []
  const busy = times[(num + index) % times.length]
  return times.filter(t => t + hours <= 22 && (t + hours <= busy || t >= busy + 2))
}

function firstAvailable(index, hours) {
  for (let offset = 1; offset <= 90; offset++) {
    const candidate = date(offset)
    if (freeTimes(candidate, index, hours).length) return candidate
  }
  return ''
}

actions.reserve = (i, guests = 2, hours = durations[0], ritual) => {
  const quote = $('#quote')
  quote.innerHTML = (
    '<div class="booking"><div class="booking-fields">' + select(
      'room',
      'Банный дом',
      rooms.map((r) => r[0]),
      rooms[i][0],
    ) +
      `<label>Дата<input type="date" id="when" min="${date(1)}" max="${date(90)}" value="${firstAvailable(i, hours)}" required></label>
 <div id="slots"></div>${select(
   'count',
   'Гостей',
   Array.from({ length: 10 }, (_, i) => i + 1),
   guests,
 )}${select('duration', 'Часов', durations, hours)}</div>
 <div class="booking-extras"><b>Добавить к сеансу</b>${extras(rituals)}</div>
 <div class="booking-total"><div class="bill" aria-live="polite"></div>${btn('Подтвердить', 'confirm')}</div></div>`
  )
  const rows = [...quote.querySelectorAll('.extra')]
  const quantity = rows.map((row,index) => {
    if (index === 1) return null
    row.insertAdjacentHTML('afterend', select('people'+index,'Гостей на услугу', [1]))
    return row.nextElementSibling.querySelector('select')
  })
  const checked = index => rows[index].querySelector('input').checked
  const cost = () => rituals.reduce((sum,[,price],j) =>
    sum + (checked(j) ? price * Number(quantity[j]?.value || 1) : 0), 0)
  let selectedTime
  const refresh = () => {
    const index = $('#room').selectedIndex,
      [name, max, rate] = rooms[index],
      count = +$('#count').value,
      h = +$('#duration').value,
      d = $('#when')
    const free = freeTimes(d.value, index, h)
    const error = !d.validity.valid
      ? 'Выберите дату в ближайшие 90 дней'
      : count > max
        ? 'Вместимость до ' + max + ' гостей. Выберите другой дом.'
        : !free.length
          ? 'Нет сеансов. Измените дату.'
          : ''
    const timesAvailable = free.map(t => t + ':00')
    if (!selectedTime && !error) selectedTime = timesAvailable[0]
    const needsChoice = !error && !timesAvailable.includes(selectedTime)
    $('#slots').innerHTML = error
      ? `<p role="alert">${error}</p>`
      : select('time', 'Время', timesAvailable, selectedTime)
    if (needsChoice) {
      const placeholder = new Option('Выбрать', '', true, true)
      placeholder.disabled = true
      $('#time').prepend(placeholder)
      $('#time').value = ''
    }
    const confirmButton = quote.querySelector('[data-do=confirm]')
    const syncTime = () => {
      const missing = !error && !$('#time').value
      confirmButton.disabled = !!error || missing
      confirmButton.textContent = missing ? 'Выберите время' : 'Подтвердить'
    }
    syncTime()
    const update = () => {
      quantity.forEach((field,j) => {
        if (!field) return
        field.parentNode.hidden = !checked(j)
        while (field.length > count) field.remove(field.length-1)
        while (field.length < count) field.add(new Option(field.length+1))
        if (field.selectedIndex < 0) field.selectedIndex = count-1
      })
      $('.bill').innerHTML = error
        ? ''
        : `${rub(rate)} × ${h} ч + ${rub(cost())}<br><b>Итого ${amount(rate * h + cost())}</b><br>На человека ≈ ${rub(Math.ceil((rate*h+cost())/count))}`
    }
    update()
    quote.onchange = (e) => {
      if (e.target.type === 'checkbox' || quantity.includes(e.target)) update()
      else if (e.target.id === 'time') {
        selectedTime = e.target.value
        syncTime()
      } else refresh()
    }
    actions.confirm = () =>
      success(
        `${name} · ${day(d.value)} в ${$('#time').value}<br>Гостей: ${count} · ${h} ч${rituals.map(([title],j) => checked(j) ? '<br>'+title+(quantity[j] ? ' × '+quantity[j].value : '') : '').join('')}<p>${$('.bill').innerHTML}</p>`,
      )
  }
  if (ritual !== undefined) quote.querySelectorAll('input[type=checkbox]')[ritual].checked = true
  refresh()
  if (trigger) {
    $('#calculator').scrollIntoView()
    $('#room').focus({preventScroll:true})
  }
}

actions.bundle = i => {
  const [, room, guests, hours, ritual] = packages[i]
  actions.reserve(room, guests, hours, ritual)
}

actions.reserve(0)

actions.calculate = () => {
  $('#calculator').scrollIntoView()
  $('#room').focus({preventScroll:true})
}
