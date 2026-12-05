const byId = id => document.getElementById(id)
const music = byId('music')
const sound = byId('sound')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const tracks = [
  ['They Call This Love', 'They call this Love', 'They call this Love'],
  ['Sarà perché ti amo', 'Sara Perche Ti Amo', 'Sara Perche ti amo'],
  ['Dilruba Dilnasheen', 'Dilruba Dilnasheen', 'Dilruba Dilneshee'],
  ['Take Me to Your Heart', 'Take me to your Heart......', 'Take me to your heart'],
  ['Yellow', 'Yellow', 'Yellow']
]
function picture(src, alt = '') {
  const img = new Image()
  img.src = src
  img.alt = alt
  return img
}
const pause = ms => new Promise(resolve => setTimeout(resolve, reduced.matches ? 0 : ms))
async function switchScene(from, to) {
  from.classList.add('leaving')
  await pause(550)
  from.hidden = true
  to.hidden = false
  to.classList.add('arrive')
  window.scrollTo({top: 0, behavior: 'instant'})
  const focus = to.querySelector('h2, a')
  focus?.focus({preventScroll: true})
}
let choosing = false
for (const [title, file, cover] of tracks) {
  const button = document.createElement('button')
  button.className = 'track'
  button.setAttribute('aria-label', 'Play ' + title)
  const play = document.createElement('span')
  play.className = 'play'
  play.textContent = '▶'
  button.append(picture('assets/covers/' + cover + '.jpg'), title, play)
  document.querySelector('.tracks').append(button)
  button.onclick = async () => {
    if (choosing) return
    choosing = true
    music.src = 'assets/music/' + file + '.mp3'
    try {
      await music.play()
      byId('error').textContent = ''
      await switchScene(byId('picker'), byId('gift'))
      sound.hidden = false
    } catch {
      byId('error').textContent = 'That song couldn’t start. Tap a song to try again.'
      choosing = false
    }
  }
}
function updateSound() {
  sound.textContent = music.paused ? '▶' : 'Ⅱ'
  sound.setAttribute('aria-label', music.paused ? 'Resume music' : 'Pause music')
}
music.onplay = music.onpause = updateSound
sound.onclick = () => music.paused ? music.play().catch(updateSound) : music.pause()

const blooms = document.querySelector('.blooms')
for (let i = 0; i < 8; i++) {
  const flower = picture('assets/flowers/fav' + (i % 3 ? 1 : 2) + '.png')
  flower.style[i % 2 ? 'right' : 'left'] = i % 3 ? '-7%' : '-3%'
  flower.style.top = (-10 + Math.floor(i / 2) * 29) + '%'
  flower.style.setProperty('--r', (i % 2 ? -32 : 32) + 'deg')
  flower.style.setProperty('--delay', (.75 + i * .18) + 's')
  blooms.append(flower)
}
document.querySelector('.unwrap').onclick = async event => {
  event.currentTarget.disabled = true
  byId('gift').classList.add('opening')
  await pause(450)
  await switchScene(byId('gift'), byId('story'))
}
const observer = 'IntersectionObserver' in window && !reduced.matches
  ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('waiting')
          observer.unobserve(entry.target)
        }
      }
    }, {threshold: .12})
  : null
function reveal(element) {
  if (!observer) return
  element.classList.add('waiting')
  observer.observe(element)
}
reveal(document.querySelector('.letter'))
const gallery = byId('gallery')
const descriptions = ['A silhouette at sunset', 'A heart made with our hands', 'Our hands framing the evening sky', 'A sunlit photograph', 'A group photograph outdoors']
for (const [i, description] of descriptions.entries()) {
  const frame = document.createElement('figure')
  frame.className = 'frame reveal'
  const photo = picture('assets/photos/' + (i + 1) + '.jpeg', description)
  photo.className = 'photo'
  photo.loading = 'lazy'
  const tape = picture('assets/scrapbook/tape' + (1 + i % 2) + '.png')
  tape.className = 'tape'
  frame.append(photo, tape)
  const stickers = ['camera', 'start', null, 'start', 'doodle_heart']
  if (stickers[i]) {
    const sticker = picture('assets/scrapbook/' + stickers[i] + '.png')
    sticker.className = 'frame-sticker'
    frame.append(sticker)
  }
  gallery.append(frame)
  reveal(frame)
}
const end = document.createElement('button')
end.className = 'finish'
end.textContent = 'Turn the page →'
gallery.append(end)
end.onclick = () => {
  end.disabled = true
  switchScene(byId('story'), byId('finale'))
}
byId('surprise').onclick = event => {
  event.currentTarget.setAttribute('aria-expanded', 'true')
  gallery.hidden = false
  gallery.tabIndex = -1
  gallery.focus({preventScroll:true})
  gallery.scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth'})
}

