(() => {
  const records = JSON.parse(get('recap-data').textContent)
  const stories = new Map(records.map(record => [record.key, record]))
  const participants = data.views.all.people
    .filter(person => stories.has(person.handle || person.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'ru'))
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

  function setupPicker({ picker, id, title, placeholder, entries, defaultKey, onSelect }) {
    picker.replaceChildren(get('report-picker-template').content.cloneNode(true))
    const trigger = picker.querySelector('.picker-trigger')
    trigger.id = id === 'recap' ? 'recap-person' : id + '-trigger'
    const value = picker.querySelector('.picker-value')
    const clear = picker.querySelector('.picker-clear')
    const menu = picker.querySelector('.picker-menu')
    const close = picker.querySelector('.picker-close')
    const search = picker.querySelector('.picker-search')
    const options = picker.querySelector('.picker-options')
    const empty = picker.querySelector('.picker-empty')
    for (const [suffix, element] of Object.entries({ value, clear, menu, close, search, options, empty })) {
      element.id = id + '-' + suffix
    }
    trigger.setAttribute('aria-controls', menu.id)
    clear.setAttribute('aria-label', 'Сбросить выбор — ' + title)
    menu.setAttribute('aria-label', title)
    menu.querySelector('strong').textContent = title
    menu.style.setProperty('--sheet-height', (154 + entries.length * 50) + 'px')
    search.placeholder = placeholder
    search.setAttribute('aria-label', placeholder)
    search.setAttribute('aria-controls', options.id)
    options.setAttribute('aria-label', title)
    let currentKey
    let activeOption

    function display(key) {
      const entry = entries.find(item => item.key === key)
      currentKey = entry?.key
      value.textContent = entry ? [entry.label, entry.detail].filter(Boolean).join(' · ') : title
      clear.hidden = currentKey === defaultKey
      value.toggleAttribute('data-selected', !clear.hidden)
      trigger.setAttribute('aria-label', entry ? title + ', ' + value.textContent : title)
    }

    function choose(key) {
      display(key)
      onSelect(currentKey)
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

    function filterOptions() {
      const term = normalize(search.value)
      const list = document.createDocumentFragment()
      entries.forEach((entry, index) => {
        const labels = [entry.label, entry.detail, ...(entry.aliases || [])]
        if (!labels.some(label => normalize(label || '').includes(term))) return
        const option = document.createElement('button')
        option.type = 'button'
        option.id = id + '-option-' + index
        option.tabIndex = -1
        option.setAttribute('role', 'option')
        option.setAttribute('aria-selected', String(currentKey === entry.key))
        option.textContent = entry.label
        if (entry.detail) {
          const nick = document.createElement('small')
          nick.textContent = entry.detail
          option.append(nick)
        }
        option.addEventListener('click', () => {
          closePicker()
          choose(entry.key)
        })
        list.append(option)
      })
      options.replaceChildren(list)
      empty.hidden = Boolean(options.childElementCount)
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
      filterOptions()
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
    search.addEventListener('input', filterOptions)
    clear.addEventListener('click', () => {
      closePicker()
      choose(defaultKey)
      trigger.focus({ preventScroll: true })
    })
    close.addEventListener('click', () => closePicker())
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
    display(defaultKey)
    return { choose, display }
  }

  const participantPicker = setupPicker({
    picker: get('recap-picker'),
    id: 'recap',
    title: 'Выберите участника',
    placeholder: 'Имя или @ник',
    entries: participants.map(person => ({
      key: person.handle || person.name, label: person.name, detail: person.handle, aliases: person.aliases,
    })),
    onSelect: key => choosePerson(participants.find(person => (person.handle || person.name) === key)),
  })

  function enhanceSelect(select) {
    const id = select.id
    let picker = get(id + '-picker')
    if (!picker) {
      const label = select.closest('label')
      const field = document.createElement('div')
      field.className = 'report-field'
      picker = document.createElement('div')
      picker.id = id + '-picker'
      picker.className = 'report-picker'
      label.before(field)
      label.htmlFor = id + '-trigger'
      select.hidden = true
      field.append(label, select, picker)
    }
    const title = id === 'manufacturer' ? 'Производитель' :
      id === 'people-sort' ? 'Сортировка участников' : 'Сортировка товаров'
    const control = setupPicker({
      picker, id, title,
      placeholder: id === 'manufacturer' ? 'Найти производителя' : 'Поиск по вариантам',
      entries: Array.from(select.options, option => ({ key: option.value, label: option.textContent })),
      defaultKey: select.options[0].value,
      onSelect: key => {
        select.value = key
        select.dispatchEvent(new Event('change', { bubbles: true }))
      },
    })
    control.display(select.value)
    select.addEventListener('change', () => control.display(select.value))
  }

  document.querySelectorAll('select').forEach(enhanceSelect)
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
      participantPicker.choose(button.dataset.openRecap)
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
