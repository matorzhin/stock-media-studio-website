// Travel along the overpass first, then fill the return stroke underneath it.
async function setupPhotoLoop(root) {
  const photos = root.querySelector('#infinity-photos')
  const sweep = root.querySelector('.loop-sweep')
  const toggle = root.querySelector('.loop-toggle')
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  let visible = false
  let paused = false
  let transition

  // A missing file must never replace a valid frame with an empty mask.
  await Promise.all(Array.from(photos.children, async photo => {
    if (!photo.decode) return
    try { await photo.decode() } catch { photo.remove() }
  }))
  if (!sweep.animate) return

  function update() {
    toggle.hidden = !motion.matches || photos.childElementCount < 2
    if (toggle.hidden) {
      transition?.cancel()
      transition = null
      return
    }
    if (paused || !visible || document.hidden) {
      transition?.pause()
      return
    }
    if (transition) {
      transition.play()
      return
    }
    transition = sweep.animate(
      [{strokeDashoffset:'100'}, {strokeDashoffset:'0'}],
      {duration:2400, delay:3200, easing:'cubic-bezier(.35,0,.65,1)', fill:'forwards'}
    )
    transition.onfinish = event => {
      if (event.target !== transition) return
      photos.append(photos.firstElementChild)
      transition.cancel()
      transition = null
      update()
    }
  }

  toggle.addEventListener('click', () => {
    paused = !paused
    toggle.classList.toggle('paused',paused)
    toggle.setAttribute('aria-label', paused
      ? 'Продолжить смену фотографий' : 'Приостановить смену фотографий')
    update()
  })
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  }).observe(root)
  document.addEventListener('visibilitychange',update)
  motion.addEventListener('change',update)

  return function replacePhotos(images) {
    transition?.cancel()
    transition = null
    photos.replaceChildren(...images)
    update()
  }
}
