import {
  fetchSeiseiStock,
  stockEndpoint,
  stockForGroup,
  unitsPerPack,
  usesClassicLimit,
  type SeiseiStock,
} from '@/seiseiStock'
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { seiseiOnly } from '@/purchase'
import type { Good } from '@/types/goods'

export const useGoodsStore = defineStore('goodsStore', () => {
  const seiseiGoods = ref<Good[]>([
    {
      title: 'Сейтан Сэйсей',
      stockGroup: 'classic',
      image: 'seysei/saysei_seitan.webp',
      weigth: 250,
      price: 180,
      count: 0,
      comission: 20,
      description: {
        text: 'Глютен (клейковина) пшеничный, 70% белка, соевый изолят, 90% белка, соль, сода, глутамат натрия, сахар, лук, чеснок, ксантанова камедь, каррагинан',
        protein: 26,
        fat: 1,
        carbs: 5.8,
        kcal: 136,
      },
    },
    {
      title: 'Сейтан Сэйсей копч',
      stockGroup: 'smoked',
      image: 'seysei/saysei_seitan_smoked.webp',
      weigth: 200,
      price: 180,
      count: 0,
      comission: 20,
      description: {
        text: 'Свежий и копченый сейтан - одного состава, но второй при горячем копчении теряет часть воды, поэтому концентрация белка в нем немного больше. Глютен (клейковина) пшеничный, 70% белка, соевый изолят, 90% белка, соль, сода, глутамат натрия, сахар, лук, чеснок, ксантанова камедь, каррагинан.',
        protein: 26,
        fat: 1,
        carbs: 5.8,
        kcal: 136,
      },
    },
    {
      title: 'Сейтан Сэйсей x2',
      stockGroup: 'classicDouble',
      image: 'seysei/saysei_seitan.webp',
      weigth: 500,
      price: 342,
      count: 0,
      comission: 30,
      description: {
        text: 'Глютен (клейковина) пшеничный, 70% белка, соевый изолят, 90% белка, соль, сода, глутамат натрия, сахар, лук, чеснок, ксантанова камедь, каррагинан',
        protein: 26,
        fat: 1,
        carbs: 5.8,
        kcal: 136,
      },
    },
    {
      title: 'Сейтан Сэйсей копч x2',
      stockGroup: 'smokedDouble',
      image: 'seysei/saysei_seitan_smoked.webp',
      weigth: 400,
      price: 342,
      count: 0,
      comission: 30,
      description: {
        text: 'Свежий и копченый сейтан - одного состава, но второй при горячем копчении теряет часть воды, поэтому концентрация белка в нем немного больше. Глютен (клейковина) пшеничный, 70% белка, соевый изолят, 90% белка, соль, сода, глутамат натрия, сахар, лук, чеснок, ксантанова камедь, каррагинан.',
        protein: 26,
        fat: 1,
        carbs: 5.8,
        kcal: 136,
      },
    },
    {
      title: 'Спаржа Сэйсей',
      stockGroup: 'asparagus',
      image: 'seysei/tofu-skin.jpg',
      weigth: 200,
      price: 270,
      maxQuantity: 2,
      count: 0,
      comission: 20,
      description: {
        text: 'Соевая спаржа фучжу, соевый соус, масло подсолнечное, кунжут, чеснок, соль, глутамат натрия, кориандр. Бережное копчение на ольховой щепе',
        protein: 0,
        fat: 0,
        carbs: 0,
        kcal: 0,
      },
    },
  ])

  const mallaktoCatalog = ref<Good[]>([
    {
      title: 'Тофу Классический',
      image: 'mallakto/tofu.webp',
      link: 'https://mallakto.ru/products/tofu/tofu-klassicheskii',
      weigth: 400,
      price: 110,
      count: 0,
      comission: 20,
    },
    {
      title: 'Тофу Классический 1 кг',
      image: 'mallakto/tofu-klassicheskii-1kg.webp',
      link: 'https://mallakto.ru/products/tofu/tofu-klassicheskii-1kg',
      weigth: 1000,
      price: 250,
      count: 0,
      comission: 35,
    },
    {
      title: 'Тофу Копченый',
      image: 'mallakto/tofu-kopchenyi.webp',
      link: 'https://mallakto.ru/products/tofu/tofu-kopchenyi',
      weigth: 400,
      price: 140,
      count: 0,
      comission: 20,
    },
    {
      title: 'Тофу Копченый 1кг',
      image: 'mallakto/tofu-kopchenyi.webp',
      link: 'https://mallakto.ru/products/tofu/tofu-kopchenyi',
      weigth: 1000,
      price: 310,
      count: 0,
      comission: 35,
    },
    {
      title: 'Тофу с чесноком и укропом',
      image: 'mallakto/tofu-s-chesnokom-i-ukropom.webp',
      link: 'https://mallakto.ru/products/tofu/tofu-s-chesnokom-i-ukropom',
      weigth: 400,
      price: 120,
      count: 0,
      comission: 20,
    },
    {
      title: 'Сейтан Пикантный',
      image: 'mallakto/seitan.webp',
      link: 'https://mallakto.ru/products/seitan/seitan-pikantnyi',
      weigth: 300,
      price: 160,
      count: 0,
      comission: 20,
    },
    {
      title: 'Сейтан Чикун',
      image: 'mallakto/seitan-chikun.webp',
      link: 'https://mallakto.ru/products/seitan/seitan-chikun',
      weigth: 300,
      price: 160,
      count: 0,
      comission: 20,
    },
    {
      title: 'Тофу-чечил "Кыр сосичка"',
      image: 'mallakto/kyr-sosichka.webp',
      link: 'https://mallakto.ru/products/produkty-iz-tofu/tofu-chechil-kyr-sosichka',
      weigth: 150,
      price: 200,
      count: 0,
      comission: 20,
    },
    // {
    //   title: 'Вегшпроты',
    //   image: 'mallakto/vegshproty.webp',
    //   link: 'https://mallakto.ru/products/produkty-iz-tofu/vegshproty',
    //   weigth: 200,
    //   price: 190,
    //   count: 0,
    //   comission: 20,
    // },
    // {
    //   title: 'Тофу-бычки',
    //   image: 'mallakto/bychki.webp',
    //   link: 'https://mallakto.ru/products/produkty-iz-tofu/tofu-bychki',
    //   weigth: 200,
    //   price: 190,
    //   count: 0,
    //   comission: 20,
    // },
    // {
    //   title: 'Некрабовые палочки',
    //   image: 'mallakto/nekrabovye-palochk.webp',
    //   link: 'https://mallakto.ru/products/produkty-iz-tofu/nekrabovye-palochki',
    //   weigth: 150,
    //   price: 190,
    //   count: 0,
    //   comission: 20,
    // },
    {
      title: 'Глазированный сырок с кокосовой стружкой',
      image: 'mallakto/syrok-s-kokosovoi-struzhkoi.webp',
      link: 'https://mallakto.ru/products/produkty-iz-tofu/glazirovannyi-syrok-s-kokosovoi-struzhkoi',
      weigth: 90,
      price: 120,
      count: 0,
      comission: 15,
    },
    {
      title: 'Глазированный сырок шоколадный с вишней',
      image: 'mallakto/syrok-vishnya.webp',
      link: 'https://mallakto.ru/products/produkty-iz-tofu/glazirovannyi-syrok-shokoladnyi-s-vishnei',
      weigth: 90,
      price: 120,
      count: 0,
      comission: 15,
    },
    {
      title: 'Глазированный сырок с арахисовой пастой',
      image: 'mallakto/syrok-s-arakhisovoi-pastoi.webp',
      link: 'https://mallakto.ru/products/produkty-iz-tofu/glazirovannyi-syrok-s-arakhisovoi-pastoi',
      weigth: 90,
      price: 120,
      count: 0,
      comission: 15,
    },
    // {
    //   title: 'Наггетсы из тофу',
    //   image: 'mallakto/naggetsy.webp',
    //   link: 'https://mallakto.ru/products/produkty-iz-tofu/naggetsy-iz-tofu',
    //   weigth: 380,
    //   price: 200,
    //   count: 0,
    //   comission: 20,
    // },
    {
      title: 'Темпе соевый классический',
      image: 'mallakto/tempe-klassicheskij.png',
      link: 'https://fungfung.ru/',
      weigth: 250,
      price: 300,
      count: 0,
      comission: 20,
    },
    {
      title: 'Темпе соевый копчёный',
      image: 'mallakto/tempe-kopchyonyj.png',
      link: 'https://fungfung.ru/',
      weigth: 250,
      price: 375,
      count: 0,
      comission: 20,
    },
    {
      title: 'Темпе нутовый классический',
      image: 'mallakto/tempe-nutovyj.png',
      link: 'https://fungfung.ru/',
      weigth: 250,
      price: 350,
      count: 0,
      comission: 20,
    },
    {
      title: 'Темпе нутовый копчёный',
      image: 'mallakto/tempe-nutovyj-kopchenyj.png',
      link: 'https://fungfung.ru/',
      weigth: 250,
      price: 400,
      count: 0,
      comission: 20,
    },
    {
      title: 'Темпе гречневый классический',
      image: 'mallakto/tempe-grechnevyj.png',
      link: 'https://fungfung.ru/',
      weigth: 250,
      price: 325,
      count: 0,
      comission: 20,
    },
  ])

  const vegSkladSpecial = ref([
    {
      title: 'Сейтан Вегачикен 1 кг',
      image: 'specials/vegchicken.webp',
      weigth: 1000,
      price: 1000,
      count: 0,
      description: {
        text: 'Клейковина пшеничная  гидратированная, вода питьевая, масло кокосовое рафинированное дезодорированное, загустители: гуаровая камедь, каррагинан, тара камедь; соль пищевая, экстракт чили, стабилизатор, комплексная пищевая добавка: ароматизатор "Курица", декстроза',
        protein: 17,
        fat: 15,
        carbs: 5.5,
        kcal: 230,
      },
    },
    // {
    //   title: 'Фарш Hi!',
    //   image: 'specials/mincemeat_HI!.webp',
    //   weigth: 400,
    //   price: 220,
    //   count: 0,
    //   description: {
    //     text: 'вода, текстурированный растительный белок (подсолнечный, соевый, гороховый), рафинированные дезодорированные растительные масла (рапсовое, кокосовое, подсолнечное), глюконат кальция, пищевые волокна, ароматизатор натуральный говядина, соль пищевая, глюкоза, концентрат пищевой сухой натуральный: Свекольный, чеснок молотый, краситель Сахарный колер I, перец черный молотый, антиокислитель - лимонная кислота, бисглицинат железа, витамин D3, витамин В12',
    //     protein: 10,
    //     fat: 15,
    //     carbs: 3.7,
    //     kcal: 197,
    //   },
    // },
    // {
    //   title: 'Наггетсы Hi!',
    //   image: 'specials/naggetsy_hi.webp',
    //   weigth: 200,
    //   price: 120,
    //   count: 0,
    //   description: {
    //     text: 'вода, рафинированные дезодорированные растительные масла (рапсовое, подсолнечное), текстурированный растительный белок (подсолнечный, соевый, гороховый), пищевые волокна, сухари панировочные (мука пшеничная, вода питьевая, краситель — Аннато), глюконат кальция, комплексная пищевая добавка «Льезон» (мука пшеничная, стабилизаторы (ксантановая камедь, камедь гуаровая, камедь рожкового дерева), ароматизатор «Курица», соль пищевая, бисглицинат железа, витамин D3, витамин В12.',
    //     protein: 9.5,
    //     fat: 15,
    //     carbs: 16.7,
    //     kcal: 234,
    //   },
    // },
  ])

  const hoodCatalog = ref<Good[]>([
    {
      title: 'Кантучини вес (кратно 100 гр)',
      image: 'hood/cookie.webp',
      weigth: 100,
      price: 80,
      count: 0,
      description: {
        text: 'Состав: Мука, банан, миндаль, масло подсолнечное, инвертный сироп, сахар, разрыхлитель. Срок хранения: 90 суток при t +18 + 25',
        protein: 9,
        fat: 16,
        carbs: 54,
        kcal: 410.4,
      },
    },
    {
      title: 'Бекон классический',
      image: 'hood/bacon.webp',
      weigth: 150,
      price: 170,
      count: 0,
      description: {
        text: 'Состав: Глютен, вода, масло кокосовое, специи (чеснок суш., паприка, паприка копч., соль), мисо паста, ароматизатор бекон, жидкий дым. Срок хранения: 90 суток при t -8 -18',
        protein: 34.6,
        fat: 9.6,
        carbs: 5.1,
        kcal: 245,
      },
    },
    {
      title: 'Бекон маринованный',
      image: 'hood/bacon.webp',
      weigth: 150,
      price: 170,
      count: 0,
      description: {
        text: 'Состав: Глютен, вода, масло кокосовое, специи, мисо паста, ароматизатор бекон, жидкий дым, маринад (соевый соус, веган мед, горчица, специи) Срок хранения: 90 суток при t -8 -18',
        protein: 33,
        fat: 9.6,
        carbs: 7.1,
        kcal: 267,
      },
    },
    {
      title: 'Блины с джемом и арахисовой пастой',
      image: 'hood/pancake_peanut.webp',
      weigth: 330,
      price: 310,
      count: 0,
      description: {
        text: 'Состав: Мука пшеничная, масло раститительное, сахар, соль, арахисовая паста, ягодный джем, банан, соевый изолят. Срок хранения: 120 суток при t -18 -25',
        protein: 0, // TODO: missed
        fat: 0, // TODO: missed
        carbs: 0, // TODO: missed
        kcal: 0, // TODO: missed
      },
    },
    {
      title: 'Блины с тофу и шпинатом',
      image: 'hood/pancake_tofu.webp',
      weigth: 330,
      price: 310,
      count: 0,
      description: {
        text: 'Состав: Мука пшеничная, шпинат масло растительное, масло кокосовое, сахар, соль, тофу, шпинат с/м., лук, чеснок, специи. Срок хранения: 120 суток при t -18 -25',
        protein: 4.8,
        fat: 5.6,
        carbs: 13.8,
        kcal: 124.1,
      },
    },
    {
      title: 'Блины с фаршем',
      image: 'hood/pancake.webp',
      weigth: 330,
      price: 220,
      count: 0,
      description: {
        text: 'Состав: Мука пшеничная, масло растительное, масло кокосовое, сахар, соль, фарш соевый, соевый соус, кинза, укроп, специи. Срок хранения: 120 суток при t -18 -25',
        protein: 17.2,
        fat: 3.6,
        carbs: 25.8,
        kcal: 204.1,
      },
    },
    {
      title: 'Лазанья',
      image: 'hood/lasagna.webp',
      weigth: 500,
      price: 400,
      count: 0,
      description: {
        text: 'Состав: Соус болоньезе (лук,морковь, томатн.паста, сельдерей, томаты с/с, текстурат соевый, гороховый, рисовый; растительные масла (подсолнечное, рапсовое, кокосовое); изолят соевого белка, специи); соус бешамель (молоко соевое, спред, мука,с пеции); мак.изд. лазанья; сыр растит. чеддер) Срок хранения: 90 суток при t -8 -18',
        protein: 7.5,
        fat: 25.4,
        carbs: 20.7,
        kcal: 341.3,
      },
    },
    {
      title: 'Фалафель',
      image: 'hood/falafel.webp',
      weigth: 500,
      price: 400,
      count: 0,
      description: {
        text: 'Состав: Нут, лук, чеснок, зелень, кунжут, льняная мука, специи, панировочные сухари. Срок хранения: 90 суток при t -8 -18',
        protein: 13.6,
        fat: 7,
        carbs: 51.6,
        kcal: 324,
      },
    },
    {
      title: 'Фарш болоньезе',
      image: 'hood/mincemeat_bolognese_500.webp',
      weigth: 500,
      price: 330,
      count: 0,
      description: {
        text: 'Состав: Лук, морковь, томатн.паста, сельдерей, томаты с/с, текстурат соевый, гороховый, рисовый; растительные масла (подсолнечное, рапсовое, кокосовое); изолят соевого белка, специи (черный перец, паприка копченая), краситель бурый рис. Срок хранения: 90 суток при t -8 -18',
        protein: 33.4,
        fat: 3.7,
        carbs: 24.4,
        kcal: 0, // TODO: missed
      },
    },
    {
      title: 'Фарш для хинкали/пельменей',
      image: 'hood/mincemeat_hinkal_500.webp',
      weigth: 500,
      price: 330,
      count: 0,
      description: {
        text: 'Состав: Фарш соевый, лук, соевый соус, кинза, укроп, подсолнечное масло, соль, специи Срок хранения: 90 суток при t -8 -18',
        protein: 0, // TODO: missed
        fat: 0, // TODO: missed
        carbs: 0, // TODO: missed
        kcal: 0, // TODO: missed
      },
    },
    {
      title: 'Хинкали грибные с картофелем (6 шт)',
      image: 'hood/hinkal.webp',
      weigth: 330,
      price: 330,
      count: 0,
      description: {
        text: 'Состав: Мука пшеничная, грибы (шампиньоны), лук, масло подсолнечное, картофель, специи (хмели-сумели, черный перец, соль, сушеный чеснок). Срок хранения: 90 суток при t -8 -18',
        protein: 4.1,
        fat: 5.2,
        carbs: 19.4,
        kcal: 140,
      },
    },
    {
      title: 'Хинкали (6 шт)',
      image: 'hood/hinkal.webp',
      weigth: 330,
      price: 330,
      count: 0,
      description: {
        text: 'Состав: Мука пшеничная, фарш соевый, лук, соевый соус, кинза, укроп, специи. Срок хранения: 90 суток при t -8 -18',
        protein: 20.6,
        fat: 10.1,
        carbs: 13,
        kcal: 206.1,
      },
    },
    {
      title: 'сыр "Вега-Классика" VEGALIZE на вес кратно 100 гр',
      image: 'hood/vegalize.webp',
      weigth: 100,
      price: 70,
      count: 0,
      description: {
        text: 'вода питьевая, масло кокосовое, стабилизатор Е1420, крахмал картофельный, стабилизатор Е1450, соль пищевая, ароматизаторы пищевые, краситель бета-каротин, консервант сорбат калия',
        protein: 0.1,
        fat: 25,
        carbs: 20,
        kcal: 305,
      },
    },
    {
      title: 'Икра красная Vegan',
      image: 'hood/caviar_red.webp',
      weigth: 100,
      price: 115,
      count: 0,
      description: {
        text: 'Вода питьевая; экстракт бурых водорослей (альгинат натрия); загустители – Е466, гуаровая камедь; соль; ароматизатор (усилители вкусаи аромата – Е621, Е627, Е631; гидролизованный овощной бульон (из подсолнечника)); масло растительное; регулятор кислотности – лактаткальция; красители – экстракт паприки, Е124; антиокислитель – Е321.',
        protein: 0,
        fat: 1,
        carbs: 2,
        kcal: 15.5,
      },
    },
    {
      title: 'Икра черная Vegan',
      image: 'hood/caviar_black.webp',
      weigth: 100,
      price: 115,
      count: 0,
      description: {
        text: 'Вода питьевая; загуститель - Е1422; соль; масло подсолнечное рафинированное дезодорированное «Первый сорт»; экстракт бурых водорослей (альгинат натрия); комплексная пищевая добавка (мальтодекстрин; усилители вкуса и аромата - Е621, Е627, Е631; ароматизаторы; гидролизованный овощной бульон (из подсолнечника); антислеживающий агент - Е551; краситель - экстракт паприки, Е153; антиокислитель - Е306; эмульгатор - Е433); загуститель - Е466; регулятор кислотности - лимонная кислота; антиокислитель - Е321.',
        protein: 0,
        fat: 3,
        carbs: 3.5,
        kcal: 40,
      },
    },
    ...vegSkladSpecial.value,
  ])

  const stock = ref<SeiseiStock>()
  const stockStatus = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
  let stockRequest: Promise<boolean> | undefined

  function refreshStock() {
    if (!stockEndpoint) return Promise.resolve(true)
    if (stockRequest) return stockRequest

    if (stockStatus.value !== 'ready') stockStatus.value = 'loading'
    stockRequest = fetchSeiseiStock(stockEndpoint)
      .then((data) => {
        stock.value = data
        stockStatus.value = 'ready'
        return true
      })
      .catch(() => {
        stockStatus.value = 'error'
        return false
      })
      .finally(() => {
        stockRequest = undefined
      })
    return stockRequest
  }

  function availability(good: Good) {
    if (stock.value && good.stockGroup) return stockForGroup(stock.value, good.stockGroup)
  }

  function quantityLimit(good: Good) {
    const perOrder = good.maxQuantity ?? 100
    const group = good.stockGroup
    if (!group || !stockEndpoint) return perOrder
    if (!stock.value || stockStatus.value !== 'ready') return 0

    if (group === 'asparagus') return Math.min(perOrder, stock.value.asparagus.remaining)

    let totalRemaining = stock.value.total.remaining
    let classicRemaining = stock.value.classic.remaining
    for (const item of seiseiGoods.value) {
      const otherGroup = item.stockGroup
      if (!otherGroup || otherGroup === 'asparagus' || item.title === good.title) continue
      const pieces = item.count * unitsPerPack(otherGroup)
      totalRemaining -= pieces
      if (usesClassicLimit(otherGroup)) classicRemaining -= pieces
    }

    const remaining = usesClassicLimit(group) ? Math.min(totalRemaining, classicRemaining) : totalRemaining
    return Math.max(0, Math.min(perOrder, Math.floor(remaining / unitsPerPack(group))))
  }

  function setQuantity(good: Good, count: number | undefined) {
    if (count == null || !Number.isSafeInteger(count) || count < 0) return
    good.count = Math.min(count, Math.max(good.count, quantityLimit(good)))
  }

  const mallaktoGoods = computed(() =>
    seiseiOnly
      ? seiseiGoods.value
      : [
          // Глазированные сырки Mallakto не участвуют в текущей закупке.
          ...mallaktoCatalog.value.filter((good) => !good.title.startsWith('Глазированный сырок ')),
          ...seiseiGoods.value,
        ],
  )
  const hoodGoods = computed(() =>
    seiseiOnly ? [] : hoodCatalog.value.filter((good) => good.title !== 'Икра черная Vegan'),
  )

  const allGoods = computed(() => mallaktoGoods.value.concat(hoodGoods.value))

  const basket = computed(() => {
    const [mallakto, hood] = [
      mallaktoGoods.value.filter((el) => el.count),
      hoodGoods.value.filter((el) => el.count),
    ]
    return {
      hood,
      mallakto,
      all: [...mallakto, ...hood],
    }
  })

  const totalSum = computed(() => {
    return basket.value.all.reduce((acc, el) => acc + el.price * el.count, 0)
  })

  const totalItemsCount = computed(() => {
    return basket.value.all.reduce((acc, el) => acc + el.count, 0)
  })

  const totalWeigth = computed(() => {
    return basket.value.all.reduce((acc, el) => acc + el.weigth * el.count, 0) / 1000
  })

  const totalComission = computed(() => {
    return basket.value.all.reduce((acc, el) => acc + (el?.comission ?? 0) * el.count, 0)
  })

  return {
    mallaktoGoods,
    hoodGoods,
    allGoods,
    vegSkladSpecial,
    stock,
    stockStatus,
    refreshStock,
    availability,
    quantityLimit,
    setQuantity,

    totalItemsCount,
    basket,
    totalSum,
    totalWeigth,
    totalComission,
  }
})
