(() => {
  const records = JSON.parse(get('recap-data').textContent)
  const stories = new Map(records.map(record => [record.key, record]))
  const participants = data.views.all.people
    .filter(person => stories.has(person.handle || person.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'ru'))
  const picker = get('recap-picker')
  const trigger = get('recap-person')
  const clear = get('recap-clear')
  const menu = get('recap-menu')
  const search = get('recap-search')
  const options = get('recap-options')
  const mobile = matchMedia('(max-width: 767px)')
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
  let activeOption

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

  function choosePerson(person) {
    selected = person && stories.get(person.handle || person.name)
    name = person?.name
    const value = get('recap-value')
    value.textContent = person ? [name, person.handle].filter(Boolean).join(' · ') : 'Выберите участника'
    value.toggleAttribute('data-selected', Boolean(person))
    trigger.setAttribute('aria-label', person ? 'Участник, ' + value.textContent : 'Участник')
    clear.hidden = !person
    chapters.replaceChildren()
    status.textContent = selected?.summary ?? ''
    if (selected) {
      selected.cards.forEach((card, index) => {
        const link = document.createElement('button')
        link.type = 'button'
        link.textContent = card.nav
        const arrow = document.createElement('span')
        arrow.className = 'recap-arrow'
        link.append(arrow)
        link.addEventListener('click', () => showCard(index))
        chapters.append(link)
      })
    }
    showCard(0)
  }

  function setActive(option, center = false) {
    activeOption?.removeAttribute('data-active')
    activeOption = option
    if (!option) {
      search.removeAttribute('aria-activedescendant')
      return
    }
    option.setAttribute('data-active', '')
    search.setAttribute('aria-activedescendant', option.id)
    const top = option.offsetTop - options.offsetTop
    const bottom = top + option.offsetHeight
    if (center) options.scrollTop = top - (options.clientHeight - option.offsetHeight) / 2
    else if (top < options.scrollTop) options.scrollTop = top
    else if (bottom > options.scrollTop + options.clientHeight) options.scrollTop = bottom - options.clientHeight
  }

  function filterPeople() {
    const term = normalize(search.value)
    const list = document.createDocumentFragment()
    participants.forEach((person, index) => {
      const labels = [person.name, person.handle, ...person.aliases]
      if (!labels.some(label => normalize(label || '').includes(term))) return
      const option = document.createElement('button')
      option.type = 'button'
      option.id = 'recap-option-' + index
      option.tabIndex = -1
      option.setAttribute('role', 'option')
      option.setAttribute('aria-selected', String(selected?.key === (person.handle || person.name)))
      option.textContent = person.name
      if (person.handle) {
        const nick = document.createElement('small')
        nick.textContent = person.handle
        option.append(nick)
      }
      option.addEventListener('click', () => {
        closePicker()
        choosePerson(person)
      })
      list.append(option)
    })
    options.replaceChildren(list)
    get('recap-empty').hidden = Boolean(options.childElementCount)
    const current = term ? null : options.querySelector('[aria-selected=true]')
    setActive(current || options.firstElementChild, true)
  }

  function positionMenu() {
    if (!menu.open || mobile.matches) return
    const bounds = trigger.getBoundingClientRect()
    const below = innerHeight - bounds.bottom
    const above = below < 380 && bounds.top > below
    menu.toggleAttribute('data-above', above)
    menu.style.setProperty('--available-height', Math.max(150, (above ? bounds.top : below) - 16) + 'px')
  }

  function openPicker() {
    if (menu.open) return
    trigger.setAttribute('aria-expanded', 'true')
    search.value = ''
    if (mobile.matches) menu.showModal()
    else menu.show()
    positionMenu()
    filterPeople()
    if (!mobile.matches) search.focus({ preventScroll: true })
  }

  function closePicker(restoreFocus = true) {
    if (!menu.open) return
    menu.close()
    trigger.setAttribute('aria-expanded', 'false')
    search.value = ''
    if (restoreFocus) trigger.focus({ preventScroll: true })
  }

  trigger.addEventListener('click', () => menu.open ? closePicker() : openPicker())
  trigger.addEventListener('keydown', event => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      openPicker()
    }
  })
  search.addEventListener('input', filterPeople)
  clear.addEventListener('click', () => {
    closePicker()
    choosePerson()
    trigger.focus({ preventScroll: true })
  })
  get('recap-close').addEventListener('click', () => closePicker())
  menu.addEventListener('cancel', event => {
    event.preventDefault()
    closePicker()
  })
  menu.addEventListener('keydown', event => {
    if (event.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      closePicker()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!activeOption) return
      const down = event.key === 'ArrowDown'
      setActive(down ? activeOption.nextElementSibling || options.firstElementChild
        : activeOption.previousElementSibling || options.lastElementChild)
    } else if (event.key === 'Enter' && (event.target === search || event.target === menu)) {
      event.preventDefault()
      activeOption?.click()
    }
  })
  menu.addEventListener('click', event => {
    if (event.target === menu && event.clientY < menu.getBoundingClientRect().top) closePicker()
  })
  document.addEventListener('pointerdown', event => {
    if (!picker.contains(event.target)) closePicker(false)
  })
  document.addEventListener('focusin', event => {
    if (!picker.contains(event.target)) closePicker(false)
  })
  mobile.addEventListener('change', () => closePicker())
  window.addEventListener('resize', positionMenu)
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
      choosePerson(participants.find(person => (person.handle || person.name) === button.dataset.openRecap))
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

  choosePerson()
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
