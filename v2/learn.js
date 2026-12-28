const star = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="12">${[0, 30, 60, 90, 120, 150].map((n) => `<path d="M50 0V100" transform="rotate(${n} 50 50)"/>`).join('')}</svg>`
main.innerHTML =
  header(
    star + 'разбор',
    { courses: 'Программы', how: 'Как учим', team: 'Преподаватели', faq: 'Родителям' },
    btn('Пробный урок', 'quiz'),
  ) +
  `
<div class="hero"><div class="copy"><small>Онлайн-школа для 8-11 классов</small>
<h1>ОГЭ и ЕГЭ<br>по <span>полочкам<svg viewBox="0 0 400 20"><path d="M2 17Q170 -5 398 12" fill="none" stroke="#fd724b" stroke-width="7"/></svg></span></h1>
<p>Математика и русский язык в мини-группах и один на один. Первый урок бесплатно.</p>${btn('Подобрать курс' + icons.right, 'quiz')}</div>
<div class="poster"><img src="0.webp" alt="Ученик с учебниками"><b>х = ?</b><i>АБВ</i>${star}</div></div>
<section id="courses"><h2>Программы</h2><div class="programs">${courses.map(([k, t, d], i) => `<article><small>${k}</small><h3>${t}</h3><p>${d}</p><a class="cta" href="learn-${i}.html">Программа ${icons.diagonal}</a></article>`).join('')}</div>
</section><section><h2>Стоимость</h2><div class="rates">${formats.map(([t, p]) => `<p>${t} <b>${rub(p)} / месяц</b></p>`).join('')}</div>
8 уроков по 60 минут в месяц по одному предмету.</section>
<section class="split" id="how"><picture class="scene">${photo(1, 'Ученица решает задание')}</picture><div><h2>Разбор по шагам</h2><h3>1. Знакомимся</h3><p>На пробном уроке за 30 минут решаем несколько задач и выбираем первую тему.</p><h3>2. Практикуемся</h3><p>Разбираем пример вместе. Затем ученик решает похожее задание сам и объясняет ход мысли.</p><h3>3. Сверяемся</h3><p>Каждый месяц делаем срез и отправляем родителям разбор ошибок и план на следующие четыре недели.</p>${btn('Попробовать бесплатно', 'quiz')}</div></section>
<section id="practice" class="split"><div><h2>Попробуйте сами</h2>${select('topic','Пример задания',subjects)}</div><div><h3 id="problem"></h3><div class="choices"></div><p role="status" id="explain"></p></div></section>
<section id="team"><h2>Преподаватели</h2><div class="split">${teachers.map(([t, d], i) => `<article>${photo(i + 2, t)}<h3>${t}</h3><b>${subjects[i]}</b><p>${d}</p></article>`).join('')}</div></section>
<section class="feature split"><h2>Что увидят родители</h2><div><b>Пример отчёта за месяц · 9 класс</b><p>Уравнения с одной переменной решает самостоятельно. В задачах на проценты иногда берёт долю от исходной цены вместо новой.</p><p>План на следующую неделю — решить три задачи на последовательные скидки и объяснить каждый шаг на доске.</p><a class="cta" href="#practice">Посмотреть задание</a></div></section>
${footer(
  'разбор',
  [
    [
      'Как проходят уроки?',
      'В видеочате с общей доской. Для участия нужны компьютер, микрофон и стабильный интернет.',
    ],
    [
      'Нужно ли сразу покупать курс?',
      'Нет. Сначала можно познакомиться с преподавателем бесплатно.',
    ],
    [
      'Что делать, если пропустили?',
      'Запись группового урока и конспект доступны в течение месяца. Индивидуальный урок можно перенести за сутки.',
    ],
  ],
  'Онлайн по всей России · Время московское · school@razbor.example',
)}`
let answers
actions.quiz = (i = NaN) => {
  const previous = dialog.open ? answers : null
  modal(
    'Подбор курса',
    select(
      'grade',
      'Класс',
      courses.map((c) => c[0]),
      courses[Number.isInteger(i) ? i : gradeIndex]?.[0],
    ) +
      select('subject', 'Предмет', subjects, $('#track')?.value) +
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
 ${select(
   'format',
   'Формат курса после пробного',
   formats.map(([t, p]) => t + ' · ' + rub(p) + '/мес'),
 )}
 ${select('time', 'Бесплатный урок · 30 мин', trial)}${btn('Записаться', 'trial')}${btn('Изменить ответы', 'quiz:' + index)}`,
  )
  actions.trial = () =>
    success(
      name +
        '<p>Пробный урок · 0 ₽<br>' +
        $('#time').value +
        '</p>Выбранный курс: ' +
        $('#format').value,
    )
}

function exercise() {
  const [question,answers,right,why] = practice[$('#topic').selectedIndex]
  $('#problem').textContent = question
  $('#explain').textContent = ''
  $('.choices').innerHTML = answers.map((a,i)=>btn(a,'answer:'+i)).join('')
  actions.answer = i => {
    document.querySelectorAll('.choices button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    $('#explain').textContent = (right===i ? 'Верно! ' : 'Ответ — '+answers[right]+'. ')+why
  }
}
$('#topic').onchange = exercise
exercise()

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
const gradeIndex = Number(document.body.dataset.page)
if (Number.isInteger(gradeIndex)) {
  const [grade,title,description] = courses[gradeIndex]
  $('.brand').href = 'index.html'
  $('nav a').href = 'index.html#courses'
  $('#courses').remove()
  $('.hero').outerHTML = `<div class="hero curriculum"><div class="copy">
    <a href="index.html#courses">Все программы</a><h1>${title}<br><span>${grade}</span></h1>
    <p>${description}</p>${btn('На пробный урок','quiz')}</div>
    <div class="plan"><h3>Первый месяц</h3>${select('track','Предмет',subjects)}
    <div id="outline" aria-live="polite"></div></div></div>`
  const track = $('#track')
  function outline() {
    const s = track.selectedIndex
    $('#outline').innerHTML = syllabus[gradeIndex][s].split('|').map((topic,i)=>
      `<p><small>Неделя ${i+1}</small>${topic}</p>`).join('') + '<b>'+teachers[s][0]+'</b>'
    $('#topic').selectedIndex = s
    exercise()
  }
  track.onchange = outline
  $('#topic').onchange = () => {
    track.selectedIndex = $('#topic').selectedIndex
    outline()
  }
  outline()
}
