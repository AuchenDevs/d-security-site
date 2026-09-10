import { DarkVeil } from './dark-veil'

const canvas = document.getElementById('dark-veil-canvas') as HTMLCanvasElement
if (canvas) {
  const veil = new DarkVeil(canvas, { hueShift: 277 }) // 40
  veil.init()
}

const wordEl = document.getElementById('changing-word')
if (wordEl) {
  const words = ['proxy', 'programs', 'services', 'servers', 'anti-bot', 'security']
  let index = 0

  setInterval(() => {
    wordEl.classList.add('fade-out')
    setTimeout(() => {
      index = (index + 1) % words.length
      wordEl.textContent = words[index]
      wordEl.classList.remove('fade-out')
    }, 300)
  }, 2500)
}
