// The native picker stores ISO dates. The editable text always uses day.month.year.
const formatDate = iso => iso.split('-').reverse().join('.')
function dateField(id, label, value, min, max) {
  return `<div class="date-field">
    <label for="${id}-text">${label}</label>
    <div class="date-row">
      <input id="${id}-text" class="date-text" type="text" inputmode="numeric" autocomplete="off"
        placeholder="ДД.ММ.ГГГГ" maxlength="10" value="${formatDate(value)}" required>
      <span class="date-picker">
        <input id="${id}" type="date" aria-label="${label}, выбрать в календаре"
          min="${min}" max="${max}" value="${value}" required>
        ${icon('M4 5h16v16H4zM4 10h16M8 3v4M16 3v4')}
      </span>
    </div>
  </div>`
}

function setDateValue(input, value) {
  if (typeof value === 'number') input.valueAsNumber = value
  else input.value = value
  const text = document.getElementById(input.id + '-text')
  text.value = formatDate(input.value)
  text.setCustomValidity('')
}

function readDateText(text) {
  const input = text.nextElementSibling.querySelector('input')
  const digits = text.value.replace(/\D/g, '').slice(0, 8)
  const before = text.value.slice(0, text.selectionStart).replace(/\D/g, '').length
  text.value = [digits.slice(0,2), digits.slice(2,4), digits.slice(4)].filter(Boolean).join('.')
  const caret = before + Number(before > 2) + Number(before > 4)
  text.setSelectionRange(caret, caret)
  const iso = digits.length === 8 ? text.value.split('.').reverse().join('-') : ''
  const ms = Date.parse(iso)
  input.value = Number.isFinite(ms) && new Date(ms).toISOString().slice(0,10) === iso ? iso : ''
  text.setCustomValidity(!input.value ? 'Введите дату в формате ДД.ММ.ГГГГ'
    : input.validity.rangeUnderflow || input.validity.rangeOverflow
      ? `Выберите дату с ${formatDate(input.min)} по ${formatDate(input.max)}` : '')
}

document.addEventListener('input', ({target}) => {
  if (target.matches('.date-text')) readDateText(target)
  if (target.matches('.date-picker input')) setDateValue(target, target.value)
}, true)

function showDatePicker(event) {
  const picker = event.target
  if (!picker.matches('.date-picker input') || !picker.showPicker) return
  try {
    picker.showPicker()
    event.preventDefault()
  } catch {
    // Embedded pages may only allow the browser's default picker action.
  }
}
document.addEventListener('click', showDatePicker)
document.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') showDatePicker(event)
})
