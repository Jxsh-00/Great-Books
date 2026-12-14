// Fragments work on their own. Keep the rail, skip link and browser title in sync.
const skip = document.querySelector('#skip')
const topics = document.querySelector('#topics')
const contents = document.querySelector('.pages')
const guideTitle = document.title
function updateTopic(){
  const target = document.getElementById(location.hash.slice(1))
  const page = target?.closest('article') ?? document.querySelector('#t0')
  skip.hidden = !contents.offsetWidth
  skip.href = '#' + page.id
  for (const link of topics.querySelectorAll('a')){
    if (link.hash === skip.hash){
      link.setAttribute('aria-current','page')
      document.title = link.lastChild.textContent + ' · ' + guideTitle
      if (getComputedStyle(topics).position === 'sticky'){
        const top = link.offsetTop
        if (top < topics.scrollTop || top + link.offsetHeight > topics.scrollTop + topics.clientHeight)
          topics.scrollTop = top - topics.clientHeight / 2
      }
    } else link.removeAttribute('aria-current')
  }
}
addEventListener('hashchange',updateTopic)
addEventListener('pageshow',updateTopic)
addEventListener('resize',updateTopic)
updateTopic()

const scenes = [
  ['The boy sees Santiago’s injured hands.', 'Endurance has a cost. A pupil can care for his teacher.'],
  ['The marlin lies tied beside the skiff.', 'Pride in the catch comes at the cost of a life Santiago values.'],
  ['A fisherman measures the bare skeleton.', 'The same bones bear witness to success and loss.']
]
const controls = document.querySelector('.switch')
const lines = document.querySelectorAll('.inference span')
for (const [i,button] of Array.from(controls.children).entries()){
  button.addEventListener('click',()=>{
    for (const item of controls.children) item.setAttribute('aria-pressed',String(button === item))
    lines.forEach((line,j)=>{line.textContent=scenes[i][j]})
  })
}
controls.hidden = false
