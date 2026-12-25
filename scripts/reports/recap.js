(() => {
  const year = 2026;
  const sources = data.sources.filter(source => {
    const date = source.title.match(/\b\d{1,2}\.\d{1,2}\.(\d{4}|\d{2})\b/);
    if (!date) return true;
    const sourceYear = Number(date[1]);
    return (sourceYear < 100 ? sourceYear + 2000 : sourceYear) === year;
  });
  const titles = new Map(sources.map(source => [source.id, source.title]));
  const people = new Map();
  for (const person of data.views.all.people) {
    const orders = person.orders.filter(order => titles.has(order.source));
    if (orders.length) people.set(person.handle || person.name, { person, orders });
  }

  const communityMass = [...people.values()].reduce((total, entry) =>
    total + entry.orders.reduce((sum, order) => sum + order.massG, 0), 0);
  const search = get("recap-search");
  const select = get("recap-person");
  const status = get("recap-status");
  const story = get("recap-story");
  const card = get("recap-card");
  const previous = get("recap-previous");
  const next = get("recap-next");
  const sortedPeople = [...people].sort(([, a], [, b]) => a.person.name.localeCompare(b.person.name, "ru"));
  const plurals = new Intl.PluralRules("ru");
  const plural = (value, forms) => number(value) + " " + forms[plurals.select(value)];
  const orderWord = value => plural(value, { one: "заказ", few: "заказа", many: "заказов", other: "заказа" });
  let selected;
  let cards = [];
  let step = 0;

  function statsFor(orders) {
    const products = new Map();
    let massG = 0;
    let amount = 0;
    let heaviest = orders[0];
    for (const order of orders) {
      massG += order.massG;
      amount += order.amount;
      if (order.massG > heaviest.massG) heaviest = order;
      for (const [name, [quantity]] of Object.entries(order.items)) {
        if (quantity <= 0) continue;
        const product = products.get(name) ?? { name, count: 0, units: 0, massG: 0 };
        product.count++;
        product.units += quantity;
        product.massG += quantity * (data.packageWeights[name] ?? 0);
        products.set(name, product);
      }
    }
    const favourite = [...products.values()].sort((a, b) =>
      b.count - a.count || b.units - a.units || a.name.localeCompare(b.name, "ru"))[0];
    const biggestProduct = [...products.values()].sort((a, b) =>
      b.massG - a.massG || a.name.localeCompare(b.name, "ru"))[0];
    return { massG, amount, heaviest, favourite, biggestProduct, variety: products.size };
  }

  function showCard() {
    const [title, value, caption] = cards[step];
    card.dataset.step = step;
    get("recap-name").textContent = selected.person.name;
    get("recap-card-title").textContent = title;
    get("recap-card-value").textContent = value;
    get("recap-card-caption").textContent = caption;
    get("recap-step").textContent = `${step + 1} из ${cards.length}`;
    previous.disabled = step === 0;
    next.disabled = step === cards.length - 1;
  }

  function showPerson() {
    const entry = people.get(select.value);
    selected = entry;
    story.hidden = !entry;
    if (!entry) return;
    status.textContent = "";
    const { orders } = entry;
    const stats = statsFor(orders);
    const { favourite, biggestProduct, heaviest } = stats;
    cards = [
      ["Закупки с твоим участием", `${orders.length} из ${sources.length}`, `На ${rub(stats.amount)} за год.`],
      ["Общий вес твоих заказов", kg(stats.massG), `${plural(stats.variety, { one: "разный товар", few: "разных товара", many: "разных товаров", other: "разных товара" })} в заказах за год.`],
    ];
    if (favourite) {
      const label = favourite.count > 1 ? "Товар на повторе" : "Твой выбор";
      cards.push([label, favourite.name, `${orderWord(favourite.count)} · ${number(favourite.units)} ед.`]);
    }
    if (heaviest.massG > 0) {
      cards.push(["Самый весомый заказ", kg(heaviest.massG), titles.get(heaviest.source) + "."]);
    }
    const community = biggestProduct?.massG > 0
      ? `Больше всего веса в твоих заказах набрал товар «${biggestProduct.name}» — ${kg(biggestProduct.massG)}.`
      : `В ${year} году в закупках участвовали ${number(people.size)} человек.`;
    cards.push(["Столько заказали все вместе", kg(communityMass), community]);
    step = 0;
    showCard();
  }

  function filterPeople(preserve = select.value) {
    const term = normalize(search.value);
    const visible = sortedPeople.filter(([, { person }]) =>
      [person.name, person.handle, ...person.aliases].some(label => normalize(label ?? "").includes(term)));
    select.replaceChildren(new Option("Выберите участника", ""),
      ...visible.map(([key, { person }]) =>
        new Option([person.name, person.handle].filter(Boolean).join(" · "), key)));
    select.disabled = !visible.length;
    if (visible.some(([key]) => key === preserve)) select.value = preserve;
    status.textContent = visible.length ? "" : "Участник с таким именем или ником не найден.";
    showPerson();
  }

  function jumpToRecap() {
    get("year-recap").scrollIntoView();
    get("recap-title").focus({ preventScroll: true });
  }

  search.addEventListener("input", () => filterPeople());
  select.addEventListener("change", showPerson);
  previous.addEventListener("click", () => { step--; showCard(); });
  next.addEventListener("click", () => { step++; showCard(); });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-open-recap]");
    if (button) {
      const personKey = button.dataset.openRecap;
      search.value = "";
      filterPeople(personKey);
      if (!people.has(personKey)) status.textContent = "У этого участника нет заказов за 2026 год.";
      jumpToRecap();
    }
    if (event.target.closest(".recap-jump")) {
      event.preventDefault();
      jumpToRecap();
    }
  });

  get("recap-share").addEventListener("click", () => {
    const { person, orders } = selected;
    const { massG, favourite } = statsFor(orders);
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#213e30";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#526e5c";
    ctx.lineWidth = 2;
    for (const angle of [-0.55, 0.3, 0.9]) {
      ctx.beginPath();
      ctx.ellipse(1020, 70, 330, 190, angle, 0, 2 * Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = "#d8ed99";
    ctx.font = "700 30px system-ui";
    ctx.fillText("СОВМЕСТНЫЕ ЗАКУПКИ · " + year, 72, 117);
    ctx.fillStyle = "#f3f1e8";
    ctx.font = "64px Georgia, serif";
    ctx.fillText("Твой год в закупках", 72, 290, 936);
    ctx.font = "700 42px system-ui";
    ctx.fillText(person.name, 72, 375, 936);
    ctx.fillStyle = "#d8ed99";
    ctx.font = "86px Georgia, serif";
    ctx.fillText(kg(massG), 72, 613, 936);
    ctx.fillStyle = "#f3f1e8";
    ctx.font = "36px system-ui";
    ctx.fillText(orderWord(orders.length) + " из " + sources.length, 72, 685, 936);
    if (favourite) {
      ctx.font = "700 28px system-ui";
      ctx.fillText(favourite.count > 1 ? "ТОВАР НА ПОВТОРЕ" : "ТВОЙ ВЫБОР", 72, 897);
      ctx.font = "45px Georgia, serif";
      ctx.fillText(favourite.name, 72, 968, 936);
    }

    canvas.toBlob(image => {
      if (!image) {
        status.textContent = "Не удалось подготовить PNG-карточку.";
        return;
      }
      const url = URL.createObjectURL(image);
      const link = document.createElement("a");
      link.href = url;
      link.download = "itogi-zakupok-2026.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  });

  filterPeople("");
})();
