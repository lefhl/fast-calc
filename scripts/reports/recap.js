(() => {
  const records = JSON.parse(get('recap-data').textContent)
  const stories = new Map(records.map(record => [record.key, record]))
  const participants = data.views.all.people
    .filter(person => stories.has(person.handle || person.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'ru'))
  const search = get('recap-search')
  const select = get('recap-person')
  const status = get('recap-status')
  const canvas = get('recap-card')
  const chapters = get('recap-chapters')
  const previous = get('recap-previous')
  const next = get('recap-next')
  const download = get('recap-share')
  const atlases = [get('recap-mascots'), get('recap-food')]
  const paint = window.posterPainter(canvas, atlases)
  let ready = false
  let selected
  let name
  let step
  let touchStart

  function showCard(index) {
    const cards = selected?.cards ?? []
    if (index < 0 || index >= cards.length && index !== 0) return
    step = index
    const card = cards[step]
    if (ready) paint(card, name)
    get('recap-actions').hidden = !card
    get('recap-intro').hidden = Boolean(card)
    if (!card) {
      get('recap-description').textContent = ''
      return
    }
    const progress = (index + 1) + ' из ' + cards.length
    get('recap-step').textContent = progress
    previous.disabled = index === 0
    next.disabled = index === cards.length - 1
    previous.parentElement.hidden = cards.length === 1
    Array.from(chapters.children).forEach((button, i) => {
      button.setAttribute('aria-current', String(i === index))
    })

    const items = card.list?.map(item => typeof item === 'string' ? item :
      item.name + ' ' + Math.round(item.share * 100) + '%')
    get('recap-description').textContent = [name, progress, card.title, card.value, card.month,
      items?.join(', '), card.caption].filter(Boolean).join('. ')
    if (ready && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.animate([{ opacity: .72, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
        { duration: 180, easing: 'ease-out' })
    }
  }

  function choosePerson() {
    selected = stories.get(select.value)
    chapters.replaceChildren()
    status.textContent = selected?.summary ?? ''
    if (selected) {
      name = participants.find(person => (person.handle || person.name) === selected.key).name
      selected.cards.forEach((card, index) => {
        const link = document.createElement('button')
        link.type = 'button'
        link.textContent = card.nav
        link.addEventListener('click', () => showCard(index))
        chapters.append(link)
      })
    }
    showCard(0)
  }

  function filterPeople(preserve) {
    const term = normalize(search.value)
    const visible = participants.filter(person =>
      [person.name, person.handle, ...person.aliases].some(value => normalize(value || '').includes(term)))
    const options = visible.map(person =>
      new Option([person.name, person.handle].filter(Boolean).join(' · '), person.handle || person.name))
    select.replaceChildren(new Option('Выберите участника', ''), ...options)
    select.disabled = visible.length === 0
    if (options.some(option => option.value === preserve)) select.value = preserve
    else if (term && options.length === 1) select.selectedIndex = 1
    choosePerson()
    if (!visible.length) status.textContent = 'Участник с таким именем или ником не найден.'
  }

  search.addEventListener('input', () => filterPeople(select.value))
  select.addEventListener('change', choosePerson)
  previous.addEventListener('click', () => showCard(step - 1))
  next.addEventListener('click', () => showCard(step + 1))
  canvas.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null
  }, { passive: true })
  canvas.addEventListener('touchend', event => {
    if (!selected || !touchStart) return
    const dx = event.changedTouches[0].clientX - touchStart.clientX
    const dy = event.changedTouches[0].clientY - touchStart.clientY
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) showCard(step + Math.sign(-dx))
    touchStart = null
  })
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-open-recap]')
    if (!button && !event.target.closest('.recap-jump')) return
    event.preventDefault()
    if (button) {
      search.value = ''
      filterPeople(button.dataset.openRecap)
      if (!selected) status.textContent = 'У этого участника нет заказов за 2026 год.'
    }
    get('year-recap').scrollIntoView()
    get('recap-title').focus({ preventScroll: true })
  })

  download.addEventListener('click', () => {
    const filename = 'zakupki-2026-' + selected.cards[step].type + '.png'
    canvas.toBlob(image => {
      if (!image) {
        status.textContent = 'Не удалось подготовить PNG-карточку.'
        return
      }
      const url = URL.createObjectURL(image)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 5000)
    }, 'image/png')
  })

  filterPeople('')
  Promise.all([document.fonts.load('700 44px Recap'), ...atlases.map(image => image.decode())])
    .then(() => {
      ready = true
      showCard(step)
      download.disabled = false
    })
    .catch(() => {
      status.textContent = 'Не удалось загрузить иллюстрации. Обновите страницу.'
    })
})()
