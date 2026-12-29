const projects = [
  ['forest','Тихолесье','Глэмпинг','Сколько стоят выходные у озера?', 'Выберите дату заезда на две ночи, загляните внутрь домика и добавьте к брони чан.'],
  ['steam','Жаръ','Банный клуб','Как разделить счёт на компанию?', 'Укажите девять гостей, выберите подходящий дом и добавьте парение для двоих.'],
  ['flowers','Лепеста','Флористика','Как уложиться в бюджет?', 'Выберите букеты до 3 000 ₽ на день рождения. Попросите флориста собрать свой вариант.'],
  ['body','выдох','Студия пилатеса','Где есть место на растяжку?', 'Выберите тренера и время суток. Если мест нет, попробуйте другой день из подсказки.'],
  ['learn','Разбор','Онлайн-школа','С чего начать подготовку к экзамену?', 'Решите задание по русскому языку и выберите время бесплатного урока.'],
]
const get = id=> document.getElementById(id)
const initial = Math.max(0, projects.findIndex(([id]) => '#'+id === location.hash))
let selected
const items = projects.map(([id,name,industry,title,description],i) => {
  const button = document.createElement('button')
  button.innerHTML = `<span>${name}</span><small>${industry}</small>`
  button.onclick = () => {
    if (selected === i) return
    showProject(i)
    location.replace(new URL('#'+id, location.href))
  }
  get('projects').append(button)

  const image = new Image(1440,900)
  image.alt = 'Открыть сайт «'+name+'»'
  image.fetchPriority = i === initial ? 'high' : 'low'
  image.src = id+'.jpg'
  get('open').append(image)
  // Prepare all five previews before the first switch, without blocking the controls.
  image.decode().catch(() => {}).then(() => {
    if (!image.naturalWidth) return
    image.classList.toggle('arriving', selected === i)
    image.classList.add('ready')
  })

  const copy = document.createElement('div')
  copy.innerHTML = `<h2>${title}</h2><p>${description}</p>`
  get('copy').append(copy)
  return {button,image,copy}
})

function showProject(index) {
  items.forEach(({button,image,copy},i) => {
    button.setAttribute('aria-pressed', i === index)
    image.setAttribute('aria-hidden', i !== index)
    copy.setAttribute('aria-hidden', i !== index)
    image.classList.remove('arriving')
    image.classList.toggle('outgoing', i === selected)
  })
  selected = index
  get('open').dataset.preview = projects[index][0]+'.jpg'
  items[index].image.fetchPriority = 'high'
  get('open').href = get('go').href = projects[index][0]+'/index.html'
}
showProject(initial)
