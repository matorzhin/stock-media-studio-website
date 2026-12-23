// Static examples from the same collection as the on-page app tour.
(() => {
  const proof = document.querySelector('.proof')
  const shots = [...proof.querySelectorAll('.proof-pic')]
  const frames = [
    ['Волна.jpg', 'ocean', 'wave'],
    ['Апельсин.jpg', 'citrus', 'orange'],
    ['Цветок.jpg', 'seeds', 'petals']
  ]
  let selected = 0
  const show = (step) => {
    selected = (selected + step + frames.length) % frames.length
    const [name, left, right] = frames[selected]
    shots.forEach((shot, i) => shot.classList.toggle('is-active', selected === i))
    proof.querySelector('.caption-a').textContent = left
    proof.querySelector('.caption-b').textContent = right
    proof.querySelector('.proof-count b').textContent = String(selected + 1).padStart(2,'0')
    proof.querySelector('.proof-name').textContent = name
    proof.setAttribute('aria-label', 'Пример ключевых слов для ' + name + ' — ' + left + ', ' + right)
  }
  proof.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => show(Number(btn.dataset.delta))))
  proof.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    show(e.key === 'ArrowRight' ? 1 : -1)
  })
  let down
  proof.addEventListener('pointerdown', e => {
    if (e.isPrimary && e.pointerType !== 'mouse') down = [e.clientX, e.clientY]
  })
  proof.addEventListener('pointercancel', () => { down = null })
  proof.addEventListener('pointerup', e => {
    if (!down || !e.isPrimary) return
    const dx = e.clientX - down[0], dy = e.clientY - down[1]
    down = null
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(dx < 0 ? 1 : -1)
  })
})()

setupPhotoLoop(document.querySelector('.photo-loop'))

function setupMascot(stage) {
  const button = stage.querySelector('.author-mascot')
  const thanks = stage.querySelector('.mascot-thanks')
  let pinned = false

  function show(visible, pin = false) {
    pinned = pin
    button.setAttribute('aria-expanded', String(visible))
    thanks.setAttribute('aria-hidden', String(!visible))
  }

  stage.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !pinned) show(true)
  })
  stage.addEventListener('pointerleave', () => {
    if (!pinned) show(false)
  })
  button.addEventListener('click', () => show(!pinned, !pinned))
  button.addEventListener('blur', () => show(false))
  document.addEventListener('pointerdown', event => {
    if (pinned && !stage.contains(event.target)) show(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') show(false)
  })
}

setupMascot(document.querySelector('.mascot-stage'))
