import { DarkVeil } from './dark-veil'

const automodSection = document.getElementById('automod')
if (automodSection) {
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        import('@skyra/discord-components-core')
        io.disconnect()
      }
    },
    { rootMargin: '1000px' }
  )
  io.observe(automodSection)
}

const canvas = document.getElementById('dark-veil-canvas') as HTMLCanvasElement
if (canvas) {
  const veil = new DarkVeil(canvas, { hueShift: 277, resolutionScale: 0.5 }) // 40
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

// Smooth scroll with custom easing
const container = document.querySelector('.scroll-container') as HTMLElement
if (container) {
  const sections = container.querySelectorAll<HTMLElement>('section')
  let animFrame: number | null = null
  let scrollTarget = container.scrollTop
  let snap: { from: number; to: number; start: number } | null = null
  const SNAP_MS = 600

  function clampTarget(t: number) {
    return Math.max(0, Math.min(container.scrollHeight - container.clientHeight, t))
  }

  function sectionIndexAt(scrollTop: number): number {
    const vh = container.clientHeight
    const center = scrollTop + vh / 2
    for (let i = 0; i < sections.length; i++) {
      const top = sections[i].offsetTop
      const bottom = top + sections[i].clientHeight
      if (center >= top && center <= bottom) return i
    }
    return sections.length - 1
  }

  function easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3)
  }

  function animate() {
    if (snap) {
      const t = Math.min((performance.now() - snap.start) / SNAP_MS, 1)
      container.scrollTop = snap.from + (snap.to - snap.from) * easeOutCubic(t)
      if (t < 1) {
        animFrame = requestAnimationFrame(animate)
        return
      }
      container.scrollTop = snap.to
      animFrame = null
      snap = null
      return
    }

    const cur = container.scrollTop
    const diff = scrollTarget - cur
    if (Math.abs(diff) < 0.5) {
      container.scrollTop = scrollTarget
      animFrame = null
      return
    }
    container.scrollTop = cur + diff * 0.22
    animFrame = requestAnimationFrame(animate)
  }

  function start() {
    if (animFrame === null) animFrame = requestAnimationFrame(animate)
  }

  // keep the target in sync when the position changes outside the loop
  container.addEventListener(
    'scroll',
    () => {
      if (animFrame === null && Math.abs(container.scrollTop - scrollTarget) > 1) {
        scrollTarget = container.scrollTop
        snap = null
      }
    },
    { passive: true }
  )

  // smooth jump for in-page anchors
  container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const el = container.querySelector(a.getAttribute('href') as string)
      if (!el) return
      e.preventDefault()
      const to = (el as HTMLElement).offsetTop
      snap = { from: container.scrollTop, to, start: performance.now() }
      scrollTarget = to
      start()
    })
  })

  container.addEventListener('wheel', (e) => {
    e.preventDefault()
    const vh = container.clientHeight
    const st = container.scrollTop
    const i = sectionIndexAt(st)
    const top = sections[i].offsetTop
    const max = top + sections[i].clientHeight - vh

    let next = scrollTarget + e.deltaY * 1.5

    if (next > max) {
      if (i < sections.length - 1) {
        snap = { from: container.scrollTop, to: sections[i + 1].offsetTop, start: performance.now() }
        scrollTarget = snap.to
      } else {
        scrollTarget = clampTarget(max)
        snap = null
      }
    } else if (next < top) {
      if (i > 0) {
        const target = sections[i - 1]
        const to = target.clientHeight > vh + 1
          ? target.offsetTop + target.clientHeight - vh
          : target.offsetTop
        snap = { from: container.scrollTop, to, start: performance.now() }
        scrollTarget = to
      } else {
        scrollTarget = clampTarget(top)
        snap = null
      }
    } else {
      scrollTarget = clampTarget(next)
      snap = null
    }
    start()
  }, { passive: false })
}
