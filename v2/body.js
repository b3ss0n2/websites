const mark = `<svg width="48" height="38" viewBox="0 0 48 38">${[0, 7, 14, 21].map((x) => `<ellipse cx="${13 + x}" cy="19" rx="10" ry="17" stroke="currentColor" fill="none" transform="rotate(20 ${13 + x} 19)"/>`).join('')}</svg>`
const days = schedule.map((_, i) => day(date(i + 1)))
main.innerHTML =
  header(
    mark + 'выдох',
    {
      schedule: 'Расписание',
      studio: 'Студия',
      team: 'Тренеры',
      price: 'Цены',
      contact: 'Контакты',
    },
    btn('Подобрать занятие', 'quiz'),
  ) +
  `
<div class="intro"><div class="copy"><small>СТУДИЯ ДВИЖЕНИЯ &nbsp; / &nbsp; ЕКАТЕРИНБУРГ</small>
<h1>Пилатес<br>в своём<br><i>ритме</i></h1>
<p>Камерные группы до 6 человек.<br>Первое занятие — ${rub(plans[0][1])}.</p>
<a class="cta" href="#schedule">Смотреть расписание ${icons.down}</a></div>
<img src="0.webp" alt="Занятие на реформере"></div>
<section id="schedule"><h2>Расписание</h2>
<div id="week"></div><div class="filters">${select('day', 'День', days)}${select('course', 'Направление', ['Все', ...classes.map((x) => x[0])])}${select('coach', 'Тренер', ['Все', ...trainers.map((x) => x[0])])}${select('period','Время',['Весь день','Утро','День','Вечер'])}</div>
<div id="lessons"  aria-live="polite"></div></section>
<section class="split" id="studio"><picture class="scene">${photo(1, 'Светлый зал с реформерами')}</picture><div><h2>Как начать?</h2>${classes.map(([name, desc], i) => `<details><summary>${name}</summary><p>${desc}</p>${btn('Найти занятие', 'find:' + i)}</details>`).join('')}${btn('Пройти подбор · 2 вопроса', 'quiz')}</div></section>
<section id="team"><h2>Тренеры</h2><div class="people">${trainers.map(([name, desc], i) => `<article>${photo(i + 2, name)}<h3>${name}</h3><p>${desc}</p></article>`).join('')}</div></section>
<section id="price"><h2>Стоимость</h2><div class="grid">${plans.map(([t, p]) => `<div>${t}<h3>${rub(p)}</h3></div>`).join('')}</div><p>Абонементы действуют 30 дней с первой тренировки на всех направлениях.</p></section>
<section class="feature split"><h2>Ваш ритм на месяц</h2><div>${select('weekly','Сколько раз в неделю планируете приходить?', ['Один раз','Два раза'])}<p id="estimate" aria-live="polite"></p><a class="cta" href="#schedule">Найти время</a></div></section>
<section class="split"><h2>Первый раз в студии</h2><div><h3>За 15 минут</h3><p>Вход со двора, на втором этаже. Встретим у стойки и покажем раздевалку. Если выбрали реформер, вместе настроим платформу.</p><h3>На занятии</h3><p>Начнём с разминки. Перед каждым упражнением тренер покажет движение и предложит более лёгкий вариант.</p>${btn('Помогите выбрать','quiz')}</div></section>
${footer(
  'выдох',
  [
    [
      'Что взять с собой?',
      'Удобную форму и носки с нескользящей подошвой. Коврики и питьевая вода есть в студии.',
    ],
    [
      'Когда прийти?',
      'За 15 минут до занятия, чтобы переодеться и познакомиться с тренером. Все занятия длятся 55 минут.',
    ],
  ],
  'Екатеринбург, Ивовая, 16 · Вход со двора, 2 этаж · 08:30–21:00 · hello@vydoh.example',
)}`
const slot = $('#day'),
  course = $('#course'),
  coach = $('#coach')
const period = $('#period')
function matches([time,c,t]) {
  const part = time < '12' ? 1 : time < '17' ? 2 : 3
  return (!course.selectedIndex || course.selectedIndex === c+1) &&
    (!coach.selectedIndex || coach.selectedIndex === t+1) &&
    (!period.selectedIndex || period.selectedIndex === part)
}
$('#week').innerHTML = days.map((d,i)=>btn(d+'<small></small>','day:'+i)).join('')
$('#week').insertAdjacentHTML('beforeend',btn('Сбросить','reset'))
actions.day = i => {
  slot.selectedIndex = i
  render()
}
function render() {
  const openings = schedule.map(list=>list.filter(row=>matches(row) && row[3]).length)
  Array.from($('#week').querySelectorAll('[data-do^="day:"]')).forEach((button,i)=>{
    button.setAttribute('aria-pressed', i===slot.selectedIndex)
    button.querySelector('small').textContent = openings[i] ? openings[i] + (openings[i]===1 ? ' занятие' : ' занятия') : 'Нет мест'
  })

  results($('#lessons'),
    schedule[slot.selectedIndex]
      .map(([time, c, t, n], i) => {
        if (!matches([time,c,t])) return ''
        return `<div class="lesson" data-key="${slot.selectedIndex}-${i}"><b>${time}</b><span>${classes[c][0]}</span><span>${trainers[t][0]}</span><small>${n ? 'Свободно: ' + n : 'Мест нет'}</small>${n ? btn('Записаться', 'lesson:' + i) : '<button disabled>Мест нет</button>'}</div>`
      })
      .join('') || '<p>На этот день нет занятий по фильтрам.</p>' + btn('Сбросить фильтры', 'reset')
  )
}
$('.filters').onchange = render
render()
actions.lesson = (i) => {
  const [time, c, t, n] = schedule[slot.selectedIndex][i]
  if (!n) return
  const info = `${classes[c][0]} · ${trainers[t][0]}<p>${slot.value}, ${time} · 55 мин<br>Первое занятие — ${rub(plans[0][1])}</p>`
  modal('Первый визит', info + btn('Подтвердить', 'confirm'))
  actions.confirm = () => {
    schedule[slot.selectedIndex][i][3]--
    dialog.addEventListener('close',()=>$('#week button[aria-pressed=true]').focus({preventScroll:true}),{once:true})
    render()
    success(info)
  }
}
actions.reset = () => {
  course.selectedIndex = coach.selectedIndex = period.selectedIndex = 0
  render()
}
actions.find = (i) => {
  dialog.close()
  course.selectedIndex = i + 1
  coach.selectedIndex = period.selectedIndex = 0
  const next = schedule.findIndex((day) => day.some(([, c, , n]) => c === i && n))
  if (next >= 0) slot.selectedIndex = next
  render()
  $('#schedule').scrollIntoView()
}
actions.quiz = () => {
  modal(
    'Что вам подходит?',
    select('goal', 'Что хочется попробовать?', [
      'Укрепить корпус',
      'Стать гибче',
      'Попробовать тренажёр',
    ]) +
      select('pace', 'Какой темп комфортнее?', ['Медленный', 'Более активный']) +
      btn('Узнать результат', 'result'),
  )
  actions.result = () => {
    const g = $('#goal').selectedIndex
    const i = g === 0 && $('#pace').selectedIndex ? 2 : g
    modal(classes[i][0], classes[i][1] + btn('Перейти к занятиям', 'find:' + i))
  }
}

function estimate() {
  const index = $('#weekly').selectedIndex + 1
  const [name,price] = plans[index]
  $('#estimate').textContent = name+' за четыре недели · '+rub(price)+' — по '+rub(price/(index*4))+' за занятие.'
}
$('#weekly').onchange = estimate
estimate()
