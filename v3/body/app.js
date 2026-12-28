const mark = `<svg width="48" height="38" viewBox="0 0 48 38">${[0, 7, 14, 21].map((x) => `<ellipse cx="${13 + x}" cy="19" rx="10" ry="17" stroke="currentColor" fill="none" transform="rotate(20 ${13 + x} 19)"/>`).join('')}</svg>`
const days = schedule.map((_, i) => day(date(i + 1)))

main.innerHTML = header(mark+'выдох',{
  schedule:'Расписание', studio:'Направления', team:'Тренеры',price:'Цены',contact:'Контакты'
},btn('Подбор занятия','quiz')) + `
<div class="intro">
  <img class="detail" src="reformer.webp" alt="Ремень и платформа реформера">
  <div class="copy">
    <h1>Пилатес<br>и растяжка</h1>
    <p>Екатеринбург, Ивовая, 16<br>Группы до 6 человек. Первый визит — ${rub(plans[0][1])}.</p>
    <a class="cta" href="#schedule">Смотреть расписание</a>
  </div>
  <img class="movement" src="mat.webp" alt="Занятие на коврике в студии">
</div>
<div class="next" id="nearest"></div>
<section id="schedule"><h2>Расписание</h2>
  <div class="filters">
    ${select('day','День',days)}
    ${select('course','Направление',['Все',...classes.map(x=>x[0])])}
    ${select('coach','Тренер',['Все',...trainers.map(x=>x[0])])}
    ${select('period','Время',['Весь день','Утро','День','Вечер'])}
    ${btn('Сбросить','reset','text-link')}
  </div>
  <div id="week" role="group" aria-label="Дни занятий"></div>
  <div id="lessons" aria-live="polite"></div>
</section>
<section class="split" id="studio">
  ${photo(0,'Боковая растяжка на реформере')}
  <div><h2>С чего начать</h2>
    ${classes.map(([name,desc],i)=>`<details><summary>${name}</summary><p>${desc}</p>
    ${btn('Занятия в расписании','find:'+i,'text-link')}</details>`).join('')}
    ${btn('Ответить на 2 вопроса','quiz')}
  </div>
</section>
<section id="team"><h2>Тренеры</h2><div class="people">
  ${trainers.map(([name,desc],i)=>`<article>${photo(i+2,name)}<div>
    <h3>${name}</h3><p>${desc}</p>${btn('Свободное время','trainer:'+i,'text-link')}</div>
  </article>`).join('')}
</div></section>
<section class="split" id="price">
  <div><h2>Стоимость</h2>
    ${plans.map(([t,p])=>`<div class="tariff"><span>${t}</span><b>${rub(p)}</b></div>`).join('')}
    <p>Абонемент действует 30 дней с первой тренировки на всех направлениях.</p></div>
  <div class="plan">${select('weekly','Сколько раз в неделю будете приходить?', ['Один раз','Два раза'])}
    <p id="estimate" aria-live="polite"></p><a class="cta" href="#schedule">Найти время</a></div>
</section>
<section class="split" id="visit">
  <div><h2>Первый визит</h2>
    <p>Приходите за 15 минут до начала. Встретим у стойки и покажем раздевалку. Если выбрали реформер, вместе настроим платформу.</p>
    ${questions([['Что взять с собой?', 'Удобную форму и носки с нескользящей подошвой. Коврики и питьевая вода есть в студии.'],
      ['Сколько длится занятие?', '55 минут вместе с разминкой. Если движение даётся тяжело, тренер покажет более лёгкий вариант.']])}
  </div>${photo(1,'Светлый зал с реформерами')}
</section>
<footer id="contact"><h2>Ивовая, 16</h2>
  Екатеринбург, вход со двора, 2 этаж<br>08:30–21:00 · <a href="#schedule">Расписание</a>
  ${demo}
</footer>`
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

actions.day = i=>{
  slot.selectedIndex=i
  render()
}
function firstMatch(start, filter) {
  for(let d=start; d<schedule.length; d++){
    const index=schedule[d].findIndex(row=>row[3]>0 && filter(row))
    if(index>=0) return {d,index,row:schedule[d][index]}
  }
}
let shownDay
function render(){
  const nearest=firstMatch(0,()=>true)
  $('#nearest').innerHTML=nearest ? `<span>Ближайшее занятие</span>
    <b>${classes[nearest.row[1]][0]} · ${days[nearest.d]}, ${nearest.row[0]}</b>
    ${btn('Записаться','nextLesson','text-link')}` : 'На этой неделе свободных мест нет'
  actions.nextLesson=()=>{
    course.selectedIndex=coach.selectedIndex=period.selectedIndex=0
    actions.day(nearest.d)
    focusAt($('#schedule'),$('#week button[aria-pressed=true]'))
    actions.lesson(nearest.index)
  }
  const openings = schedule.map(list=>list.filter(row=>matches(row) && row[3]).length)
  pressChoice($('#week'),slot.selectedIndex)
  $('#week').querySelectorAll('small').forEach((el,i)=>{
    el.textContent = openings[i] ? openings[i] + (openings[i]===1?' занятие':' занятия') : 'Нет мест'
  })
  let list=schedule[slot.selectedIndex].map(([time,c,t,n],i)=>{
    if(!matches([time,c,t])) return ''
    return `<div class="lesson" data-key="${slot.selectedIndex}-${i}">
      <b>${time}</b><span>${classes[c][0]}</span><span>${trainers[t][0]}</span>
      <small>${n?'Свободно мест — '+n:'Мест нет'}</small>
      ${n?btn('Записаться','lesson:'+i):''}
    </div>`
  }).join('')
  if(!list) list='<p>На этот день нет занятий по фильтрам.</p>'
  if(!openings[slot.selectedIndex]){
    const next=firstMatch(slot.selectedIndex+1,matches) || firstMatch(0,matches)
    list+=next?btn('Есть места · '+days[next.d]+', '+next.row[0],'available:'+next.d)
      :'<p>На неделе нет свободных мест по выбранным условиям.</p>'+btn('Сбросить фильтры','reset')
  }
  const direction = Math.sign(slot.selectedIndex - shownDay) || 0
  shownDay = slot.selectedIndex
  results($('#lessons'),list,direction)
}
actions.available=d=>{
  actions.day(d)
  focusAt($('#week'),$('#lessons button'))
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
    const key = slot.selectedIndex+'-'+i
    dialog.addEventListener('close',()=>{
      const currentDay = $('#week button[aria-pressed=true]')
      const row = $('#lessons [data-key="'+key+'"]')
      currentDay.focus({preventScroll:true})
      reveal(currentDay.querySelector('small'))
      reveal(row?.querySelector('small'))
    },{once:true})
    render()
    finish('Ваша запись',info,'M3 17C3 1 17 1 17 16S3 32 3 17M9 17C9 1 23 1 23 16S9 32 9 17M15 17C15 1 29 1 29 16S15 32 15 17')
  }
}
actions.reset = () => {
  const resetFromResults = $('#lessons').contains(trigger)
  course.selectedIndex = coach.selectedIndex = period.selectedIndex = 0
  render()
  if (resetFromResults) focusAt($('#week'), $('#week [aria-pressed=true]'))
}

function findLesson(c,t){
  dialog.close()
  course.selectedIndex=c
  coach.selectedIndex=t
  period.selectedIndex=0
  actions.day(firstMatch(0,matches)?.d ?? 0)
  focusAt($('#schedule'),$('#week button[aria-pressed=true]'))
}
actions.find = i=>findLesson(i+1,0)
actions.trainer = i=>findLesson(0,i+1)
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
  reveal($('#estimate'))
}
$('#weekly').onchange = estimate
estimate()
