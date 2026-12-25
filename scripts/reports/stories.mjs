// Each family has its own nickname and a sticker from one of the two atlases.
// Products with different pack sizes compete by ordered weight.
const families = [
  [/^Сырок/, 'Сырки', 'Сырковая душа', 0],
  [/^Сейтан Сэйсей|^Спешл с нори/, 'Сейтан Seisei', 'В ритме Seisei', 1],
  [/^Тофу( |$)/, 'Тофу', 'Тофу на бис', 2],
  [/^Темпе/, 'Темпе', 'В своём темпе', 9],
  [/^Сейтан/, 'Сейтан Mallakto', 'Сейтан на бис', 1],
  [/^Бекон/, 'Бекон', 'Беконный блюз', 10],
  [/^VEGALIZE/, 'Сыр VEGALIZE', 'Сырная тяга', 11],
  [/^Икра/, 'Икра', 'Икра на ура', 12],
  [/^Кантучини/, 'Кантучини', 'Кофе и хруст', 17],
  [/^Вегачикен/, 'Вегачикен', 'Крылья года', 14],
  [/^Блины/, 'Блины', 'Вечная Масленица', 4],
  [/^Наггетсы/, 'Наггетсы', 'Культ хруста', 3],
  [/^Котлеты/, 'Котлеты HI!', 'Котлетный клуб', 14],
  [/^Фрикадельки/, 'Фрикадельки HI!', 'Всё по кругу', 16],
  [/^Фарш HI/, 'Фарш HI!', 'Фарш-бросок', 6],
  [/^Фарш болоньезе/, 'Болоньезе', 'Паста зовёт', 6],
  [/^Хинкали/, 'Хинкали', 'Хинкали навсегда', 13],
  [/^Фалафель/, 'Фалафель', 'Ода фалафелю', 16],
  [/^Лазанья/, 'Лазанья', 'Слой за слоем', 6],
  [/^Кыр/, 'Кыр сосичка', 'Кыр на бис', 11],
  [/^Копчёная спаржа/, 'Спаржа Seisei', 'Дымный акцент', 6],
  [/^Вегшпроты/, 'Вегшпроты', 'Балтийский бриз', 15],
  [/^Тофу-бычки/, 'Тофу-бычки', 'На волне', 15],
  [/^Некрабовые/, 'Некрабовые палочки', 'Морской бриз', 15],
  [/^Заменитель яйца/, 'Заменитель яйца', 'Секрет выпечки', 6],
]

const collections = [
  ['Сырки', 'Сладкий хет-трик', ['с арахисом', 'с кокосом', 'с вишней']],
  ['Темпе', 'Все грани темпе', ['классический', 'копчёный', 'из нута', 'из нута копчёный', 'гречневый']],
  ['Блины', 'Блинное трио', ['с джемом', 'с тофу', 'с фаршем']],
  ['Тофу', 'Тофу на все лады', ['классический', 'копчёный', 'с зеленью']],
  ['Сейтан Seisei', 'Двойной дубль', ['классический', 'копчёный', 'двойной', 'копчёный двойной']],
  ['Икра', 'Красное и чёрное', ['красная', 'чёрная']],
]

function variant(name, label) {
  if (label === 'Сырки' || label === 'Блины') return name.slice(name.indexOf(' с ') + 1)
  if (label === 'Икра') return name.split(' ')[1]
  if (label === 'Тофу' || label === 'Темпе' || label === 'Сейтан Seisei') {
    return name.replace(/^(Тофу|Темпе|Сейтан Сэйсей)/, '').replace(/ (400 г|1 кг)$/, '').trim() || 'классический'
  }
  return name
}

const format = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3 })
const kg = grams => format.format(grams / 1000) + ' кг'
const plural = new Intl.PluralRules('ru')
function count(n, one, few, many) {
  return n + ' ' + { one, few, many }[plural.select(n)]
}
const orders = n => count(n, 'заказ', 'заказа', 'заказов')
const curds = n => count(n, 'сырок', 'сырка', 'сырков')
const months = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']

function sourceMonth(title) {
  const date = title.match(/\b\d{1,2}\.(\d{2})(?:\.(\d{4}|\d{2}))?\b/)
  if (!date) throw new Error('Missing date in ' + title)
  const year = Number(date[2] ?? 2026)
  return year === 26 || year === 2026 ? Number(date[1]) : 0
}

function profile(person, calendar, weights) {
  const groups = new Map()
  const baskets = []
  const activeMonths = new Set()
  let amount = 0
  let grams = 0
  let orderCount = 0
  for (const order of person.orders) {
    const month = calendar.get(order.source)
    if (!month) continue
    activeMonths.add(month)
    orderCount++
    amount += order.amount
    grams += order.massG
    const basket = new Set()
    for (const [name, [qty]] of Object.entries(order.items)) {
      if (qty <= 0) continue
      const family = families.find(([pattern]) => pattern.test(name))
      if (!family || !weights[name]) throw new Error('Check category and weight for ' + name)
      const [, label, title, art] = family
      if (!groups.has(label)) groups.set(label, { label, title, art, grams: 0, units: 0, hits: 0, variants: new Set() })
      const item = groups.get(label)
      item.grams += qty * weights[name]
      item.units += qty
      item.variants.add(variant(name, label))
      basket.add(label)
    }
    for (const label of basket) groups.get(label).hits++
    baskets.push({ month, items: order.items })
  }
  return { key: person.handle || person.name, groups, baskets, orderCount, activeMonths, grams, amount }
}

function byWeight(a, b) {
  return b.grams - a.grams || b.hits - a.hits || a.label.localeCompare(b.label, 'ru')
}

function podium(person, rankings) {
  const results = []
  for (const item of person.groups.values()) {
    const field = rankings.get(item.label)
    const place = field.findIndex(entry => entry.grams === item.grams) + 1
    if (place > 3 || field.length < place * 5 || item.units < 2) continue
    const tied = field[place]?.grams === item.grams
    const isCurd = item.label === 'Сырки'
    const title = isCurd && place === 1 ? 'Сырковая корона' : item.title
    const value = isCurd ? curds(item.units) : kg(item.grams)
    const lead = place === 1 && !tied
    const gap = isCurd ? curds(item.units - field[1].units) : kg(item.grams - field[1].grams)
    const result = tied ? 'Делишь ' + place + '-е место' : 'У тебя ' + place + '-е место'
    const caption = result + ' из ' + field.length + ' в категории «' + item.label + '».' +
      (lead ? ' Отрыв от второго места — ' + gap + '.' : '')
    results.push({ type: 'podium', nav: 'Место в тройке', title, art: item.art, value, caption, place, total: field.length })
  }
  return results.sort((a, b) => a.place - b.place || b.total - a.total)[0]
}

function collection(person, rankings) {
  const sets = []
  for (const [label, title, list] of collections) {
    const item = person.groups.get(label)
    const complete = entry => list.every(v => entry.variants.has(v))
    if (!item || !complete(item)) continue
    const field = rankings.get(label)
    const owners = field.filter(complete).length
    const caption = 'В категории «' + label + '» полный набор собрали ' + owners + ' из ' + field.length + '. Ты в их числе!'
    sets.push({ type: 'set', nav: 'Коллекция', title, art: item.art, list, caption, owners })
  }
  return sets.sort((a, b) => b.list.length - a.list.length || a.owners - b.owners)[0]
}

// Look for the simplest combination unique to a buyer. A combination can
// appear more than once in their orders, so count people rather than rows.
function* combinations(items) {
  const names = Object.keys(items).filter(name => items[name][0] > 0).sort()
  for (const [i, a] of names.entries()) {
    for (let j = i + 1; j < names.length; j++) {
      const pair = [a, names[j]]
      yield pair
      for (const c of names.slice(j + 1)) yield [...pair, c]
    }
  }
}

const signatureThemes = [
  [/копчён.*копчён/iu, 'Двойной дым'],
  [/копчён.*зеленью/iu, 'Дым и зелень'],
  [/Икра/, 'Икра к столу'],
  [/Вегшпроты|бычки|Некрабовые/, 'Морской десант'],
  [/Блины.*Кантучини/, 'Бранч мечты'],
  [/Кантучини|с джемом/, 'Дело к чаю'],
  [/копчён.*Сырок|Сырок.*копчён/, 'Дым и шоколад'],
  [/Сырок/, 'Место для десерта'],
  [/Фалафель.*Хинкали/, 'Дружба кухонь'],
  [/Блины/, 'Блинный бранч'],
  [/Тофу.*Тофу/, 'Тофу в квадрате'],
  [/Наггетсы/, 'Хруст в главной роли'],
  [/Бекон/, 'Бекон и компания'],
  [/VEGALIZE|Кыр/, 'Сырный ход'],
  [/Сэйсей/, 'Банда Seisei'],
  [/Темпе.*Тофу/, 'Соевая лига'],
  [/копчён/iu, 'С дымком'],
]

function signatureTitle(names, quantities, exact) {
  if (exact && quantities[0] > 1 && new Set(quantities).size === 1) return 'Всё поровну'
  const products = names.join(' ')
  const theme = signatureThemes.find(([pattern]) => pattern.test(products))
  return theme?.[1] ?? (names.length === 2 ? 'Особый дуэт' : 'Секретное трио')
}

function signatures(everyone) {
  const candidates = new Map()
  for (const person of everyone) {
    for (const { items, month } of person.baskets) {
      for (const names of combinations(items)) {
        const quantities = names.map(name => items[name][0])
        for (const exact of [false, true]) {
          const key = JSON.stringify([names, exact ? quantities : null])
          if (!candidates.has(key)) {
            candidates.set(key, { person, names, month, exact, quantities })
          } else if (candidates.get(key)?.person !== person) {
            candidates.set(key, null)
          }
        }
      }
    }
  }

  const best = new Map()
  for (const match of candidates.values()) {
    if (!match) continue
    const { person, names, exact, quantities, month } = match
    const art = names.map(name => families.find(([pattern]) => pattern.test(name))[3])
    // Prefer a unique combination irrespective of quantity, then distinct foods and shorter names.
    const score = (exact ? 1000 : 0) + (names.length - new Set(art).size) * 100 + names.join('').length
    if (best.has(person) && best.get(person).score <= score) continue
    const list = names.map((name, index) => (exact ? quantities[index] + ' × ' : '') + name)
    const caption = exact
      ? 'За весь год только в твоём заказе эти товары сошлись именно в таких количествах.'
      : 'За весь год только у тебя эти товары оказались вместе в одной корзине.'
    best.set(person, {
      type: 'signature', nav: 'Твой почерк', title: signatureTitle(names, quantities, exact),
      list, art, month: months[month - 1], score, caption,
    })
  }
  return best
}

function affinity(person, rankings, totalOrders, skip) {
  const choices = []
  for (const item of person.groups.values()) {
    if (item.hits < 2 || item.art === skip) continue
    const others = rankings.get(item.label).reduce((sum, other) => sum + other.hits, 0) - item.hits
    const share = item.hits / person.orderCount
    const typical = others / (totalOrders - person.orderCount)
    if (share <= typical || share < 0.2) continue
    const pct = Math.round(100 * typical)
    const frequency = share === 1 ? 'в каждом твоём заказе' : 'в ' + item.hits + ' из ' + person.orderCount + ' твоих заказов'
    const caption = '«' + item.label + '» — ' + frequency + '. У остальных — ' +
      (pct ? 'в ' + pct + '%' : 'менее чем в 1%') + ' заказов.'
    choices.push({ type: 'affinity', nav: 'Дело вкуса', title: item.title, art: item.art,
      value: Math.round(100 * share) + '%', caption, score: share - typical })
  }
  return choices.sort((a, b) => b.score - a.score)[0]
}

function streak(person, everyone) {
  let best = []
  let run = []
  for (let m = 1; m <= 12; m++) {
    if (person.activeMonths.has(m)) run.push(m)
    else run = []
    if (run.length > best.length) best = run
  }
  if (best.length < 3) return
  const peers = everyone.filter(other => best.every(m => other.activeMonths.has(m))).length
  return {
    type: 'streak', nav: 'Серия заказов', title: 'Без перерыва',
    value: count(best.length, 'месяц', 'месяца', 'месяцев') + ' подряд', list: best.map(m => months[m - 1]),
    caption: 'Ты в числе ' + peers + ' из ' + everyone.length + ' участников с заказами в каждом из этих месяцев.',
  }
}

function mix(person) {
  const top = [...person.groups.values()].sort(byWeight).slice(0, 3)
  const title = person.groups.size === 1 ? 'Сольный выход' : person.groups.size === 2 ? 'Двойная порция' : 'Твой микс'
  const list = top.map(item => ({ name: item.label, share: item.grams / person.grams }))
  const caption = orders(person.orderCount) + ' за год. ' + (list.length === 1
    ? 'В корзине один фаворит на все сто.'
    : person.groups.size > 3 ? 'Вот три главные категории и их доли в общем весе.' : 'Вот как распределился вес покупок.')
  return { type: 'mix', nav: 'Состав корзины', title, art: top[0].art, list, caption, value: kg(person.grams) }
}

export function storiesFor(data) {
  const calendar = new Map(data.sources.map(source => [source.id, sourceMonth(source.title)]))
  const everyone = data.views.all.people.map(person => profile(person, calendar, data.packageWeights))
    .filter(person => person.orderCount)
  const totalOrders = everyone.reduce((sum, person) => sum + person.orderCount, 0)
  const rankings = new Map()
  const unique = signatures(everyone)
  for (const person of everyone) {
    for (const item of person.groups.values()) {
      if (!rankings.has(item.label)) rankings.set(item.label, [])
      rankings.get(item.label).push(item)
    }
  }
  for (const field of rankings.values()) field.sort(byWeight)

  return everyone.map(person => {
    const medal = podium(person, rankings)
    const set = collection(person, rankings)
    const signature = unique.get(person)
    const taste = affinity(person, rankings, totalOrders, medal?.art ?? set?.art)
    const series = streak(person, everyone)
    const cards = [medal, signature, set, taste, series].filter(Boolean)
    const limit = person.orderCount < 3 ? 2 : 5
    if (cards.length < limit) cards.push(mix(person))
    const summary = [orders(person.orderCount), kg(person.grams), format.format(person.amount) + ' ₽'].join(' · ')
    return { key: person.key, cards: cards.slice(0, limit), summary }
  })
}
