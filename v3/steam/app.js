const steamMark = icon('M6 13C9 10 3 8 6 4M12 12C15 9 9 7 12 2M18 13C21 10 15 8 18 4M4 14C-3 21 27 21 20 14M3 18Q12 25 21 18', 1.4)

main.innerHTML = `<div class="hero">
  ${header('ЖАРЪ',{rooms:'Банные дома',calculator:'Бронирование',gift:'Сертификаты',rules:'Перед визитом'},btn('Выбрать время','calculate'))}
  <div class="intro"><h1>Русские бани<br>на дровах</h1>
    <p>Отдельный дом для компании до 10 человек.<br>Два часа от ${rub(rooms[0][2]*2)}.</p>
    ${btn('Рассчитать стоимость','calculate')}
  </div>
  <div class="address"><span>Екатеринбург, Кедровый проезд, 7</span><span>Ежедневно с 10:00 до 22:00</span></div>
</div>
<section id="rooms"><h2>Банные дома</h2>
  <div class="houses"><div id="roomList">${rooms.map(([t,max,p],i)=>
    btn(`<span>${t}</span>До ${max} гостей · ${rub(p)} за час`,'show:'+i)).join('')}</div>
    <article id="tour" aria-live="polite"></article>
  </div>
</section>
<section class="stays"><h2>Готовые сеансы</h2>
  ${packages.map(([title,r,n,h,x],i)=>`<div class="package"><h3>${title}</h3>
    <p>${rooms[r][0]} · ${n} ${n===1?'гость':n===2?'гостя':'гостей'} · ${h} ч<br>${rituals[x][0]}</p>
    ${btn('Выбрать за '+rub(rooms[r][2]*h+rituals[x][1]),'bundle:'+i)}</div>`).join('')}
</section>
<section id="calculator"><h2>Стоимость сеанса</h2><div id="quote"></div></section>
<section id="ritual" class="split">
  ${photo(0,'Каменка и деревянное ведро в парной')}<div><h2>Парение и уход</h2>
  <p>Закажите парение с дубовым веником для одного или нескольких гостей. После парной можно остаться на массаж или выйти к горячему чану.</p>
  <p>Ритуалы проходят в арендованное время. Чан оплачивается один раз за всю компанию.</p>
  ${btn('Выбрать услуги','calculate','text-link')}</div>
</section>
<section id="gift" class="split"><div class="voucher">ЖАРЪ ${steamMark}<span>Подарочный сертификат</span></div>
  <div><h2>В подарок</h2><p>Электронный сертификат на аренду дома или ритуалы. Действует год.</p>${btn('Выбрать номинал','gift')}</div>
</section>
<section id="rules"><h2>Перед визитом</h2><div>
  <h3>Что входит в аренду</h3><p>Дом и терраса остаются за вашей компанией. К приезду затопим печь, заварим травяной чай и подготовим простыни и полотенца.</p>
  <h3>Когда приехать</h3><p>За 10 минут до начала. Оставьте последние 15 минут аренды на душ и переодевание.</p>
  <h3>Что взять с собой</h3><p>Чистые тапочки и закуски. Посуда есть в доме. В парной запрещены алкоголь и стекло.</p>
</div></section>
<footer id="contact"><div>Екатеринбург, Кедровый проезд, 7<br>Ежедневно с 10:00 до 22:00</div>
  <a href="#calculator">К бронированию</a>${demo}</footer>`

loadHeroPhoto()

actions.show = i=>{
  const [name,,,description] = rooms[i]
  pressChoice($('#roomList'),i)
  $('#tour').innerHTML = photo(i+1,name)+`<p>${description}</p>`+btn('Выбрать время','reserve:'+i)
  reveal($('#tour').querySelector('img'))
}
actions.show(0)

actions.gift = () => {
  modal('Сертификат', select('amount', 'Номинал', gifts.map(rub)) + btn('Оформить', 'issue'))
  actions.issue = () => finish('Сертификат','Номинал · '+$('#amount').value,'M3 9H29V26H3ZM3 15H29M16 26V9C12 -2 0 8 16 9C20 -2 32 8 16 9')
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
${select(
   'count',
   'Гостей',
   Array.from({ length: 10 }, (_, i) => i + 1),
   guests,
 )}${select('duration', 'Часов', durations, hours)}<div id="slots"></div></div>
 <div class="booking-extras"><h3>Услуги к сеансу</h3><p>Парение и массаж за гостя, чан за всю компанию.</p>${extras(rituals)}</div>
 <div class="booking-total"><div class="bill" aria-live="polite"></div>${btn('Подтвердить', 'confirm')}</div></div>`
  )
  const rows = [...quote.querySelectorAll('.extra')]
  const quantity = rows.map((row,index) => {
    if (index === 1) return null
    row.insertAdjacentHTML('afterend','<div class="people-count" inert>'+
      select('people'+index,index===0?'Гостей на парение':'Гостей на массаж', [1])+'</div>')
    return row.nextElementSibling.querySelector('select')
  })
  const checked = index => rows[index].querySelector('input').checked
  const cost = () => rituals.reduce((sum,[,price],j) =>
    sum + (checked(j) ? price * Number(quantity[j]?.value || 1) : 0), 0)
  let selectedTime = freeTimes($('#when').value, i, hours)[0]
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

    const alternative = rooms.findIndex(r=>r[1]>=count)
    const next = Array.from({length:90},(_,j)=>date(j+1)).find(x=>x>d.value && freeTimes(x,index,h).length)
    const suggestion = count>max && d.validity.valid
      ? btn('Выбрать «'+rooms[alternative][0]+'»','larger:'+alternative,'text-link')
      : next && d.validity.valid ? btn('Показать '+day(next),'later','text-link') : ''
    $('#slots').innerHTML=error ? `<div role="alert">${error}</div>${suggestion}` :
      `<div>Начало сеанса</div><div class="times" role="group" aria-label="Свободные часы">
      ${free.map(t=>btn(t+':00','hour:'+t)).join('')}</div>`
    const confirmButton = quote.querySelector('[data-do=confirm]')
    const syncTime=()=>{
      const missing = !free.includes(selectedTime)
      confirmButton.disabled = !!error || missing
      confirmButton.textContent = error ? 'Подтвердить' : missing ? 'Выберите время' :
        'Подтвердить · '+selectedTime+':00 – '+(selectedTime+h)+':00'
      if(!error) pressChoice($('.times'),selectedTime)
    }
    actions.hour = t=>{selectedTime=t;syncTime()}
    actions.larger = i=>{
      $('#room').selectedIndex=i
      refresh()
      $('#room').focus()
    }
    actions.later = ()=>{
      d.value=next
      refresh()
      d.focus()
    }
    syncTime()
    const update = () => {
      quantity.forEach((field,j) => {
        if (!field) return
        field.closest('.people-count').inert = !checked(j)
        while (field.length > count) field.remove(field.length-1)
        while (field.length < count) field.add(new Option(field.length+1))
        if (field.selectedIndex < 0) field.selectedIndex = count-1
      })
      $('#quote .bill').innerHTML = error
        ? ''
        : `${rub(rate)} × ${h} ч + ${rub(cost())}<br><b>Итого ${amount(rate * h + cost())}</b><br>Поровну с каждого ≈ ${rub(Math.ceil((rate*h+cost())/count))}`
    }
    update()
    quote.onchange = (e) => {
      if (e.target.type === 'checkbox' || quantity.includes(e.target)) update()
      else refresh()
    }
    actions.confirm = () =>
      finish('Ваш сеанс',
        `${name} · ${day(d.value)} в ${selectedTime+':00'}<br>Гостей: ${count} · ${h} ч${rituals.map(([title],j) => checked(j) ? '<br>'+title+(quantity[j] ? ' × '+quantity[j].value : '') : '').join('')}<p>${$('#quote .bill').innerHTML}</p>`,
        'M9 14C13 10 5 8 9 4M16 12C20 8 12 6 16 2M23 14C27 10 19 8 23 4M3 18H29Q26 29 16 29Q6 29 3 18',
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
