const star = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="12">${[0, 30, 60, 90, 120, 150].map((n) => `<path d="M50 0V100" transform="rotate(${n} 50 50)"/>`).join('')}</svg>`

const gradeIndex = Number(document.body.dataset.page)
const curriculum = Number.isInteger(gradeIndex)
const subjectsInUrl = new URLSearchParams(location.search).get('subject')
const subjectIndex = subjectsInUrl==='1'?1:0
const trialSlots = trial.map((slot,i)=>btn(slot,'startAt:'+i)).join('')
const syllabus = [
  ['Доли и проценты|Линейные уравнения|Углы и треугольники|Задачи из жизни',
   'Корни слов|Приставки|Основа предложения|Краткое изложение'],
  ['Расчёты по таблицам|Графики функций|Подобие треугольников|Вариант ОГЭ на время',
   'Сжатое изложение|Синтаксический анализ|Анализ текста|Сочинение с примерами'],
  ['Преобразование выражений|Тригонометрия|Производная|Графики и касательные',
   'Орфоэпия|Паронимы|Грамматические нормы|Связность текста'],
  ['Показательные уравнения|Неравенства|Стереометрия|Развёрнутое решение',
   'Сложные предложения|Средства выразительности|Позиция автора|Аргументация в сочинении'],
]

const practiceBlock = `<div id="practice">
  <h2>Попробуйте сами</h2>
  ${select('topic','Задание',subjects)}
  <h3 id="problem"></h3>
  <div class="choices"></div>
  <p role="status" id="explain"></p>
  ${btn('На пробный урок','quiz','text-link')}
</div>`
function programPage(){
  const [grade,title,description]=courses[gradeIndex]
  return `<div class="hero curriculum"><div class="copy">
    <a href="index.html#courses">Все программы</a><h1>${title}<br>${grade}</h1>
    <p>${description}</p>${btn('На пробный урок','quiz')}</div>
    <div class="plan"><h2>Первый месяц</h2>${select('track','Предмет',subjects,subjects[subjectIndex])}
    <div id="outline" aria-live="polite"></div></div></div>
    <section class="lesson-sheet split">${photo(0,'Ученик с учебниками')}${practiceBlock}</section>`
}
function home(){
  return `<div class="hero"><div class="copy">
    <h1>ОГЭ и ЕГЭ<br>по <span>полочкам<svg aria-hidden="true" viewBox="0 0 400 20"><path d="M2 17Q170 -5 398 12" fill="none" stroke="currentColor" stroke-width="8"/></svg></span></h1>
    <p>Математика и русский язык онлайн для 8–11 классов. Первый урок бесплатно.</p>
    ${btn('Подобрать курс','quiz')}
  </div>${practiceBlock}</div>
  <section id="courses"><h2>Программы</h2><div class="programs">
    ${courses.map(([k,t,d],i)=>`<a href="learn-${i}.html"><b>${k}</b><h3>${t}</h3><span>${d}</span>
    <strong>План на месяц ${icons.right}</strong></a>`).join('')}
  </div></section>`
}
main.innerHTML = header(star+'разбор',{courses:'Программы',price:'Цены',team:'Преподаватели',parents:'Родителям'},
  btn('Пробный урок','quiz'))+(curriculum?programPage():home())+`
<section class="split" id="how">
  ${photo(1,'Ученица решает задание')}<div><h2>Полчаса с преподавателем</h2>
    <p>На пробном уроке вместе решаем несколько задач на общей доске. Смотрим, на каком шаге возникает трудность. В конце выбираем первую тему и формат занятий.</p>
    ${btn('Выбрать пробный урок','quiz')}</div>
</section>
<section id="price"><h2>Стоимость обучения</h2><p>8 уроков по 60 минут в месяц по одному предмету.</p>
  ${formats.map(([title,p],i)=>`<div class="format">
    <h3>${title}</h3><p>${i?'Время и темы под ученика. Занятие можно перенести за сутки.':'Общий темп и обсуждение задач. Записи доступны месяц.'}</p>
    <b>${rub(p)} в месяц</b></div>`).join('')}
</section>
<section id="team"><h2>Преподаватели</h2>
  <div class="split">${teachers.map(([name,d],i)=>`<article>
    ${photo(i+2,name)}<h3>${name}</h3><b>${subjects[i]}</b><p>${d}</p>
    ${btn('Пробный урок','teacher:'+i,'text-link')}</article>`).join('')}</div>
</section>
<section id="parents" class="split">
  <div><h2>Родителям</h2>
    ${questions([
      ['Что понадобится для занятий?', 'Компьютер с микрофоном и стабильный интернет. Урок проходит в видеочате с общей доской.'],
      ['Когда платить за курс?', 'Познакомиться с преподавателем можно бесплатно. Решение о продолжении принимаете после урока.'],
      ['Как следить за прогрессом?', 'Каждый месяц отправляем родителям разбор ошибок и план на следующие четыре недели.']
    ])}</div>
  <div class="report"><b>Пример отчёта · 9 класс, математика</b>
    <p>Уравнения решает самостоятельно. В задачах на проценты иногда считает скидку от исходной цены вместо новой.</p>
    <p>На следующей неделе решим три задачи на последовательные скидки с объяснением каждого шага.</p>
    ${btn('Решить пример','example','text-link')}</div>
</section>
<section id="trial"><h2>Бесплатный урок</h2>
  <p>Выберите удобные полчаса. Время московское.</p>
  <div>${trialSlots}</div>
</section>
<footer id="contact">Онлайн по всей России · ${btn('Выбрать время урока','chooseTime','text-link')}${demo}</footer>`

function syncTopic(){
  const s=$('#topic').selectedIndex
  if(curriculum){
    $('#track').selectedIndex=s
    $('#outline').innerHTML=syllabus[gradeIndex][s].split('|').map((topic,i)=>
      `<p><small>Неделя ${i+1}</small>${topic}</p>`).join('')+'<b>'+teachers[s][0]+'</b>'
    $('nav a').href=$('.copy a').href='index.html?subject='+s+'#courses'
  }else{
    document.querySelectorAll('.programs a').forEach((a,i)=>a.href='learn-'+i+'.html?subject='+s)
  }
  exercise()
}
if(curriculum){
  $('.brand').href='index.html'
  $('#track').onchange=()=>{
    $('#topic').selectedIndex=$('#track').selectedIndex
    syncTopic()
  }
}
$('#topic').selectedIndex=subjectIndex
$('#topic').onchange=syncTopic
actions.example=()=>{
  $('#topic').selectedIndex=0
  syncTopic()
  focusAt($('#practice'),$('#topic'))
}
actions.teacher=i=>{
  $('#topic').selectedIndex=i
  syncTopic()
  actions.quiz()
}
let answers, format = 0, trialTime = 0
actions.chooseTime = () => {
  modal('Выберите время урока', '<p>Бесплатно · 30 минут. Время московское.</p>'+trialSlots)
}
actions.startAt = i=>{
  actions.quiz()
  trialTime=i
}
actions.quiz = (i = NaN) => {
  const previous = Number.isInteger(i) ? answers : null
  if (!previous) { format=0; trialTime=0 }
  modal(
    'Подбор курса',
    select(
      'grade',
      'Класс',
      courses.map((c) => c[0]),
      courses[Number.isInteger(i) ? i : gradeIndex]?.[0],
    ) +
      select('subject', 'Предмет', subjects, $('#topic').value) +
      select('goal', 'Цель', ['Уверенно сдать', 'Получить высокий балл']) +
      select('level', 'Как сейчас с предметом?', [
        'Есть пробелы в основе',
        'Решаю базовые задания',
        'Справляюсь со сложными',
      ]) +
      btn('Посмотреть рекомендацию', 'recommend'),
  )
  if (previous) previous.forEach((v, i) => (dialog.querySelectorAll('select')[i].value = v))
}
actions.recommend = () => {
  answers = Array.from(dialog.querySelectorAll('select'), (e) => e.value)
  const index = $('#grade').selectedIndex,
    [grade, title] = courses[index],
    s = $('#subject').selectedIndex
  const level = $('#level').selectedIndex,
    high = $('#goal').selectedIndex
  const topic = [
    ['дробей и уравнений', 'орфографии'],
    ['текстовых задач', 'пунктуации'],
    ['планиметрии', 'структуры сочинения'],
  ][level][s]
  const name = title + ' · ' + subjects[s] + ' · ' + grade
  modal(
    'Ваш вариант',
    `<b>${name}<br>${teachers[s][0]}</b><p>Начнём с ${topic}. ${high ? 'Затем перейдём к заданиям повышенной сложности.' : 'Закрепим обязательные темы на коротких вариантах.'}</p><p>Это ориентир по вашим ответам. Уровень уточним на занятии.</p>

 <fieldset><legend>Формат курса после пробного</legend>
 ${formats.map(([title,p],i)=>`<label><input type="radio" name="format" value="${i}" ${i===format?'checked':''}>
   <span>${title}<b>${rub(p)} в месяц</b></span></label>`).join('')}</fieldset>
 ${select('time','Бесплатный урок · 30 мин',trial,trial[trialTime])}
 ${btn('Записаться бесплатно','trial')}${btn('Изменить ответы','quiz:'+index,'text-link')}`,
  )
  dialog.onchange=()=>{
    format=Number($('input[name=format]:checked').value)
    trialTime=$('#time').selectedIndex
  }
  actions.trial=()=>finish('Пробный урок',`${name}<p>Пробный урок · 0 ₽<br>${$('#time').value}</p>
    После пробного · ${formats[format][0]} за ${rub(formats[format][1])} в месяц`,
    'M3 15Q9 17 12 23Q19 11 29 5M3 29Q14 25 29 27')
}
function exercise() {
  const [question,answers,right,why] = practice[$('#topic').selectedIndex]
  $('#problem').textContent = question
  $('#explain').textContent = ''
  $('#practice .text-link').hidden = true
  const underline = '<svg aria-hidden="true" viewBox="0 0 100 9" preserveAspectRatio="none"><path pathLength="1" d="M2 7 Q42 0 98 5"/></svg>'
  $('.choices').innerHTML = answers.map((a,i)=>btn(a+underline,'answer:'+i)).join('')
  actions.answer = i => {
    $('#practice .text-link').hidden = false
    const buttons = document.querySelectorAll('.choices button')
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    buttons[right].classList.add('correct')
    const verdict = right===i ? icon('M2 11Q7 14 9 20Q16 8 22 4',2.5)+' Верно!' : 'Ответ — '+answers[right]+'.'
    $('#explain').innerHTML = `<b>${verdict}</b> <span>${why}</span>`
    reveal($('#explain span'),4,190,115)
    reveal($('#practice .text-link'),3,160,165)
  }
}

syncTopic()
