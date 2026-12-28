const projects = [
  ['forest','Тихолесье','Глэмпинг','Сколько стоят выходные у озера?', 'Выберите дату заезда на две ночи, загляните внутрь домика и добавьте к брони чан.'],
  ['steam','Жаръ','Банный клуб','Как разделить счёт на компанию?', 'Укажите девять гостей, выберите подходящий дом и добавьте парение для двоих.'],
  ['flowers','Лепеста','Флористика','Как уложиться в бюджет?', 'Выберите букеты до 3 000 ₽ на день рождения. Попросите флориста собрать свой вариант.'],
  ['body','выдох','Студия пилатеса','Где есть место на растяжку?', 'Выберите тренера и время суток. Если мест нет, попробуйте другой день из подсказки.'],
  ['learn','Разбор','Онлайн-школа','С чего начать подготовку к экзамену?', 'Решите задание по русскому языку и выберите время бесплатного урока.'],
]
const get = id=> document.getElementById(id)
function showProject(index) {
  const [id,name,,title,description] = projects[index]
  for(const [i,button] of [...get('projects').children].entries()) button.setAttribute('aria-pressed',index===i)
  const image=document.querySelector('img')
  image.src=id+'.jpg'
  image.alt='Открыть сайт «'+name+'»'
  get('open').href=get('go').href=id+'/index.html'
  document.querySelector('h2').textContent=title
  document.querySelector('p').textContent=description
}
projects.forEach(([id,name,industry],i)=>{
  const button=document.createElement('button')
  button.innerHTML=`<span>${name}</span><small>${industry}</small>`
  button.onclick=()=>{
    showProject(i)
    location.replace(new URL('#'+id, location.href))
  }
  get('projects').append(button)
})
showProject(Math.max(0,projects.findIndex(([id])=>'#'+id===location.hash)))
