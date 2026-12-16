import engine from './苏州/摄影生成系统_V4.json'
import sample from './苏州/Sample_台北秋日/sample_user_input.json'
import md from './苏州/摄影生成系统_V4.md?url'
import json from './苏州/摄影生成系统_V4.json?url'
const $ = (selector) => document.querySelector(selector)
const cards = [...document.querySelectorAll('.deck .print')]
const album = $('.album')
const viewer = $('dialog')
const toggle = $('.autoplay')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let paused = reduced.matches
let hovering = false
let current = 0
let timer

function schedule() {
  clearTimeout(timer)
  const stopped =
    paused ||
    hovering ||
    viewer.open ||
    document.hidden ||
    album.matches(':has(:focus-visible)')
  $('.paging span').ariaLive = stopped ? 'polite' : 'off'
  if (!stopped) timer = setTimeout(() => showPhoto(current + 1), 3500)
}
function showPhoto(index) {
  const next = (index + cards.length) % cards.length
  // 旧相纸在最上层滑出并淡去，避免换层时两张照片突然互相遮挡。
  if (next !== current && !reduced.matches) {
    const overlay = cards[current].cloneNode(true)
    overlay.inert = true
    overlay.style.zIndex = '3'
    $('.deck').append(overlay)
    const direction = next === (current + 1) % cards.length ? 'left' : 'right'
    overlay.getBoundingClientRect()
    overlay.dataset.position = direction
    const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 780,
      easing: 'ease-in-out',
    })
    fade.onfinish = () => overlay.remove()
  }
  current = next
  cards.forEach((card, i) => {
    const offset = (i - current + cards.length) % cards.length
    card.hidden = false
    card.inert = offset > 1 && offset !== cards.length - 1
    // 以环形距离定位前后两张，其他照片在背后等待。
    const distance = offset > cards.length / 2 ? offset - cards.length : offset
    card.dataset.position =
      ['behind-left', 'left', 'front', 'right', 'behind-right'][distance + 2] ??
      'back'
    card.querySelector('button').ariaLabel =
      (i === current ? '放大' : '查看') + card.querySelector('img').alt
  })
  $('.paging span').textContent = [current + 1, cards.length]
    .map((n) => String(n).padStart(2, '0'))
    .join(' / ')
  schedule()
}
function setPaused(value) {
  paused = value
  toggle.ariaLabel = paused ? '继续轮播' : '暂停轮播'
  toggle
    .querySelector('path')
    .setAttribute(
      'd',
      paused ? 'M6 3L21 12L6 21Z' : 'M6 4h4v16H6zm8 0h4v16h-4z',
    )
  schedule()
}
toggle.onclick = () => setPaused(!paused)
reduced.onchange = () => setPaused(reduced.matches)
album.onpointerenter = (e) => {
  hovering = e.pointerType !== 'touch'
  schedule()
}
album.onpointerleave = () => {
  hovering = false
  schedule()
}
album.onfocusin = schedule
album.onfocusout = () => queueMicrotask(schedule)
document.addEventListener('visibilitychange', schedule)
viewer.onclose = schedule
cards.forEach((card, i) => {
  card.querySelector('button').onclick = () =>
    i === current ? enlarge(card) : showPhoto(i)
})
document
  .querySelectorAll('.paging button:not(.autoplay)')
  .forEach((button, i) => {
    button.onclick = () => showPhoto(current + (i ? 1 : -1))
  })
showPhoto(0)
setPaused(paused)
function enlarge(container) {
  const { src, alt } = container.querySelector('img')
  Object.assign($('dialog img'), { src, alt })
  viewer.showModal()
  schedule()
}
document.querySelectorAll('.zoom').forEach((button) => {
  button.onclick = () => enlarge(button)
})
$('.portrait-link').onclick = () => enlarge($('.portrait'))
viewer.onclick = () => viewer.close()

$('#md').href = md
$('#json').href = json
$('#ma-license').href = new URL(
  './assets/mashanzheng-license.txt',
  import.meta.url,
).href
$('#caveat-license').href = new URL(
  './assets/caveat-license.txt',
  import.meta.url,
).href

const form = $('.editor')
const status = $('[role=status]')
const defaults = sample.user_input
const names = {
  theme: '主题',
  location: '城市',
  season: '季节',
  weather: '天气',
  timeline: '时间线',
  count: '成片张数',
  aspect_ratio: '画面比例',
  character: '人物',
  ootd: '穿搭',
  style: '摄影风格',
  landmarks: '地标',
  references: '参考图用途（可选）',
  additional_requirements: '补充要求',
}
for (const [key, label] of Object.entries(names)) {
  const long = ['additional_requirements', 'character', 'ootd'].includes(key)
  const row = document.createElement('label')
  row.textContent = label
  const field = document.createElement(long ? 'textarea' : 'input')
  if (long) field.rows = key === 'additional_requirements' ? 4 : 2
  if (key === 'count') {
    field.type = 'number'
    field.min = '1'
    field.required = true
  }
  if (key === 'references') field.placeholder = '留空即不上传参考图'
  field.name = key
  field.id = key
  field.defaultValue = defaults[key] ?? ''
  if (long || ['theme', 'references', 'style'].includes(key))
    row.className = 'wide'
  row.append(field)
  $(
    [
      'character',
      'ootd',
      'style',
      'landmarks',
      'references',
      'additional_requirements',
    ].includes(key)
      ? '#more .fields'
      : '.fields',
  ).append(row)
}
// 数量由 count 控制，保留原始台北示例中的三张表述直到读者修改。
const count = form.elements.namedItem('count')
const extra = form.elements.namedItem('additional_requirements')
count.addEventListener('input', () => {
  if (count.validity.valid)
    extra.value = extra.value.replace(
      /分别生成(三|[0-9]+)张独立照片/,
      '分别生成' + count.valueAsNumber + '张独立照片',
    )
})
function readInput() {
  const input = Object.fromEntries(new FormData(form))
  input.count = count.valueAsNumber
  if (!input.references.trim()) input.references = null
  return input
}
const fallback = $('textarea[readonly]')
function update() {
  status.textContent = ''
  fallback.hidden = true
  $('#amount').textContent = count.value || '指定数量的'
  $('pre').textContent = JSON.stringify({ user_input: readInput() }, null, 2)
}
form.oninput = update
form.onreset = () => queueMicrotask(update)
update()
async function copy(full) {
  if (!form.reportValidity()) return
  const data = { ...(full ? engine : {}), user_input: readInput() }
  const text = JSON.stringify(data, null, 2)
  try {
    await navigator.clipboard.writeText(text)
    status.textContent = full
      ? '已复制基础引擎提示词和本次需求，粘贴到生图对话即可。'
      : '已复制本次需求，请和基础引擎一起发送。'
  } catch {
    fallback.hidden = false
    fallback.value = text
    fallback.select()
    status.textContent = '请手动复制下方选中的提示词。'
  }
}
form.onsubmit = (event) => {
  event.preventDefault()
  copy(true)
}
$('#short').onclick = () => copy(false)

// 让键盘用户顺着图示跳到对应控件，保留锚点导航和浏览器返回行为。
document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = document.getElementById(link.hash.slice(1))
    if (target) target.focus({ preventScroll: true })
  })
})
