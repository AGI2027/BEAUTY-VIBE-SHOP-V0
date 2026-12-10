// Тексты витрины Beauty Vibe. RU — основной, EN — американский английский.
// Правила PROMPT Z: только позитив и выгоды, утвердительные формулировки, один ярлык «Демо-версия» на страницу.
// Полные юридические формулировки и сноски *N — только на странице legal.html («Информация для клиентов»).

export const SUBS = [
  { id: 'makeup', ru: 'Макияж', en: 'Makeup' },
  { id: 'skincare', ru: 'Уход за кожей', en: 'Skincare' },
  { id: 'body', ru: 'Тело', en: 'Body care' },
  { id: 'hair', ru: 'Волосы', en: 'Hair care' },
  { id: 'fragrance', ru: 'Ароматы', en: 'Fragrance' },
];

const ruPlural = (n, one, few, many) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};

export const S = {
  ru: {
    skip: 'Перейти к содержанию',
    demoLabel: 'Демо-версия',
    payNote: 'Демо-версия, оплата не списывается.',
    seal: 'Доставляет RUUSA ✈',
    langSwitch: 'English',
    mainNav: 'Основное меню',
    footerNav: 'Полезное',
    partner: 'Beauty Vibe × RUUSA: выкупаем косметику и ароматы в США под ваш заказ и привозим в Россию',
    footerAbout: 'Beauty Vibe — бьюти-витрина RUUSA. Выкупаем товар в американских магазинах под ваш заказ, привозим в Россию и передаём через СДЭК или Авито Доставку.',
    footerSmall: 'Названия брендов указаны для описания товаров; иллюстрации — авторские.',
    manager: 'Все подробности уточняйте у менеджера.',
    tg: { write: 'Написать в Telegram', short: 'Telegram', title: 'RUUSA в Telegram', channel: 'Канал RUUSA', group: 'Чат покупателей', bot: 'Бот-помощник' },
    nav: { home: 'Главная', shop: 'Витрина', edits: 'Подборки', how: 'Как это работает', gift: 'Подарки', faq: 'Вопросы', favorites: 'Избранное', legal: 'Информация для клиентов' },
    ruusa: { site: 'Сайт RUUSA', track: 'Статус заказа (RUUSA)', delivery: 'Доставка по РФ (RUUSA)' },
    countItems: (n) => `${n} ${ruPlural(n, 'позиция', 'позиции', 'позиций')}`,
    badge: { golden: 'Компактный формат', set: 'Набор', solid: 'Сухая текстура', usOnly: 'Релиз США', special: 'Формат по запросу' },
    estimate: 'ориентир',
    from: 'от',
    inUs: 'в магазине США',
    prepayShort: 'предоплата 50%',
    deliveryShort: 'Доставка по РФ оплачивается отдельно.',
    order: 'Заказать',
    orderTg: 'Заказать в Telegram',
    split: {
      goodsUs: 'Цена в магазине США',
      work: 'Сервис RUUSA ({m}%)',
      total: 'Итого за товар, ориентир',
      prepay: 'Предоплата 50%',
    },
    fxSaved: 'Курс ЦБ РФ: {fx} ₽ за $1 на {date}',
    lead: {
      title: 'Оставить заявку',
      intro: 'Напишите, что хотите заказать, — менеджер свяжется с вами и подтвердит состав и сумму.',
      what: 'Что купить',
      whatPh: 'Например: Rare Beauty Soft Pinch, оттенок Hope, 2 шт.',
      method: 'Как с вами связаться',
      tg: 'Telegram',
      phone: 'Телефон',
      contact: 'Ваш контакт',
      contactPhTg: '@username',
      contactPhPhone: '+7 900 000-00-00',
      name: 'Имя (по желанию)',
      consent: 'Отправляя заявку, вы соглашаетесь с обработкой данных RUUSA для связи по заказу.',
      consentMore: 'Подробнее',
      submit: 'Отправить заявку',
      honeypot: 'Оставьте это поле пустым',
    },
    index: {
      title: 'Косметика и парфюмерия из США',
      desc: 'Beauty Vibe × RUUSA: косметика и парфюмерия из американских магазинов под ваш заказ. Доставка по России через СДЭК или Авито Доставку.',
      eyebrow: 'Beauty Vibe × RUUSA',
      h1: 'Косметика и парфюмерия из США — под ваш заказ',
      lead: 'Выбирайте любимые американские бренды: мы выкупаем товар в США специально для вас, привозим в Россию и передаём через СДЭК или Авито Доставку.',
      benefits: [
        'Американские релизы, наборы и нишевые ароматы',
        'Выкуп в магазинах США под ваш заказ',
        'Передача через СДЭК или Авито Доставку',
        'Менеджер на связи в Telegram',
      ],
      ctaShop: 'Открыть витрину',
      sealNote: 'RUUSA привозит заказы из США в Россию.',
      subsTitle: 'Разделы полки',
      editsTitle: 'Подборки',
      editsLead: 'Четыре подборки с короткой историей каждой находки.',
      editsAll: 'Все подборки',
      featTitle: 'Сейчас на полке',
      priceTitle: 'Прозрачная цена',
      priceLead: 'В цену входят цена в американском магазине по курсу ЦБ и сервис RUUSA: выкуп, доставка в Россию и проверка заказа.',
      priceExample: 'Пример: {title}. Подробный расчёт — в карточке товара.',
      payTitle: 'Оплата в два этапа',
      pay: [
        'Предоплата 50% — после того как менеджер подтвердит заказ.',
        'Остаток 50% — когда заказ приехал в Россию.',
        'Доставка по РФ оплачивается отдельно по тарифу СДЭК или Авито Доставки.',
        'Каждый заказ выкупается под клиента — состав и сумму менеджер согласует с вами заранее.',
      ],
      ruusaTitle: 'Доставляет RUUSA',
      ruusaLead: 'RUUSA выкупает товар в США, привозит его в Россию и передаёт через СДЭК или Авито Доставку. Статус заказа удобно смотреть на сайте RUUSA.',
    },
    shop: {
      title: 'Витрина',
      desc: 'Витрина Beauty Vibe: макияж, уход, ароматы и наборы из США. Цены — ориентир по курсу ЦБ, предоплата 50%.',
      h1: 'Витрина',
      lead: 'Косметика и ароматы из США. Цены — ориентир по курсу ЦБ, оплата в два этапа: 50% при заказе и 50% при получении.',
      filters: 'Фильтры',
      q: 'Поиск по названию или бренду',
      sub: 'Раздел',
      all: 'Все разделы',
      brand: 'Бренд',
      allBrands: 'Все бренды',
      price: 'Цена в магазине США, $',
      from: 'от',
      to: 'до',
      flags: 'Особенности',
      golden: 'Компактный формат (до 2 кг)',
      solid: 'Сухая текстура',
      sets: 'Наборы',
      sort: 'Сортировка',
      sortTrunk: 'Рекомендуем',
      sortPriceAsc: 'Цена по возрастанию',
      sortPriceDesc: 'Цена по убыванию',
      apply: 'Показать',
      reset: 'Сбросить',
      results: 'Товары',
      count: (n, total) => `Показано: ${n} из ${total}`,
      empty: 'Сбросьте часть фильтров — или оставьте заявку, и менеджер подберёт товар под ваш запрос.',
      noscript: 'Фильтры и пересчёт по текущему курсу работают с включённым JavaScript. Ниже — весь список по сохранённому курсу.',
    },
    product: {
      title: 'Карточка товара',
      h1: 'Карточка товара',
      desc: 'Карточка товара Beauty Vibe: цена в США, ориентир в рублях и предоплата 50%.',
      crumbs: 'Навигационная цепочка',
      noscript: 'Карточка товара собирается с помощью JavaScript. Все товары и цены — на витрине.',
    },
    edits: {
      title: 'Подборки',
      h1: 'Подборки',
      lead: 'Подборки помогают быстро найти лучшее с американских полок: релизы США, подарочные наборы, нишевые ароматы и компактные хиты.',
      toc: 'Подборки на странице',
    },
    how: {
      title: 'Как работает заказ',
      desc: 'Как заказать косметику и парфюмерию из США в Beauty Vibe: заявка, предоплата 50%, выкуп в США и доставка по России.',
      h1: 'Как работает заказ',
      lead: 'Каждый товар мы выкупаем в американском магазине специально под ваш заказ и привозим в Россию.',
      steps: [
        { h: '1. Выбираете товар', p: 'На витрине видно цену в США, ориентир в рублях по курсу ЦБ и предоплату 50%.' },
        { h: '2. Оставляете заявку', p: 'Через форму на сайте или в Telegram. Менеджер свяжется с вами и подтвердит состав и сумму.', lead: true },
        { h: '3. Предоплата 50%', p: 'Вносится после подтверждения заказа. Остаток 50% — когда заказ приехал в Россию.', pay: true },
        { h: '4. Выкуп в США', p: 'RUUSA покупает товар в американском магазине специально под вас.' },
        { h: '5. Доставка в Россию', p: 'RUUSA привозит заказ в Москву и сверяет его с заявкой.' },
        { h: '6. Передача по России', p: 'Через СДЭК или Авито Доставку. Доставка по РФ оплачивается отдельно по тарифу перевозчика.', link: 'delivery.html', linkText: 'Доставка по РФ (RUUSA)' },
        { h: '7. Статус заказа', p: 'По коду заказа удобно следить за статусом на сайте RUUSA и в Telegram.', link: 'track.html', linkText: 'Статус заказа (RUUSA)' },
      ],
      partnerTitle: 'Кто есть кто',
      partner: [
        'Beauty Vibe — бьюти-витрина RUUSA: мы отбираем косметику и ароматы из США и рассказываем о них.',
        'RUUSA выкупает товар в США, привозит его в Россию и передаёт вам через СДЭК или Авито Доставку.',
      ],
      timingTitle: 'Сроки и детали',
      formulaTitle: 'Как считается ориентир',
      formula: 'Ориентир = цена в США × курс ЦБ РФ × (1 + сервис RUUSA). Сервис RUUSA для косметики — 80–100%, для парфюмерии — 70–90%. Предоплата — 50% цены товара.',
    },
    gift: {
      title: 'Подарочные сертификаты',
      desc: 'Подарочный сертификат Beauty Vibe × RUUSA: получатель сам выберет косметику или аромат из США.',
      h1: 'Подарочные сертификаты',
      lead: 'Подарите выбор: сертификат RUUSA подходит для Beauty Vibe и сайта RUUSA — получатель сам выберет косметику или аромат из США.',
      body: [
        'Оставьте заявку на сертификат: укажите номинал и для кого подарок — менеджер подготовит сертификат и пришлёт детали.',
      ],
      cta: 'Сертификаты на сайте RUUSA',
      formTitle: 'Заявка на сертификат',
      whatPh: 'Например: сертификат на 10 000 ₽ для подруги',
      setsTitle: 'Готовый подарок',
      setsLead: 'Наборы помады, румян и бальзамов удобно дарить: несколько оттенков в одной позиции.',
      setsLink: 'Подборка «Новогодние наборы»',
    },
    faq: {
      title: 'Вопросы и ответы',
      desc: 'Ответы Beauty Vibe о заказе косметики и ароматов из США: оплата, доставка по России, заявка.',
      h1: 'Вопросы и ответы',
      lead: 'Коротко о заказе косметики и ароматов из США.',
    },
    legal: {
      title: 'Информация для клиентов',
      desc: 'Условия заказа Beauty Vibe × RUUSA: предоплата 50%, доставка по РФ, выкуп под клиента, согласие на обработку персональных данных.',
      h1: 'Информация для клиентов',
      lead: 'Здесь собраны условия заказа и полные формулировки сносок.',
      termsTitle: 'Условия заказа',
      terms: [
        'Предоплата 50% вносится после того, как менеджер подтвердит заказ; остаток 50% — при получении заказа в России.',
        'Доставка по РФ (СДЭК или Авито Доставка) оплачивается отдельно по тарифу перевозчика.',
        'Каждый заказ выкупается в США под конкретного клиента, поэтому состав и сумму менеджер согласует с вами до оплаты.',
        'Цены на сайте — ориентир по курсу ЦБ РФ на дату расчёта; точную сумму менеджер подтверждает в заявке.',
      ],
      detailsTitle: 'Сроки, документы и возвраты',
      consentTitle: 'Согласие на обработку персональных данных',
      consent: [
        '✅ Согласие на обработку персональных данных. Продолжая пользоваться сайтом, ботом или Mini App RUUSA и отправляя заявку, вы даёте RUUSA согласие на обработку ваших данных (имя, контакт в Telegram или телефон, текст заявки) для связи по заявке и выполнения заказа, включая передачу службе доставки. Согласие действует до отзыва: напишите менеджеру в @ruusa_bot или отправьте боту /delete_my_data.',
      ],
      keyTitle: 'Главное для косметики и парфюмерии',
      allTitle: 'Сноски *1–*15',
      siteTitle: 'Как устроен этот сайт',
      site: [
        'Заявки с сайта передаются менеджеру RUUSA; ответ приходит в Telegram или по телефону.',
        'Избранное хранится в вашем браузере (localStorage, ключи с префиксом bvs:v0:).',
        'Курс ЦБ подгружается с сервера RUUSA; пока связь восстанавливается, показан сохранённый курс с датой.',
        'Иллюстрации товаров — авторские; названия брендов указаны для описания товаров.',
      ],
    },
    favorites: {
      title: 'Избранное',
      desc: 'Избранные товары Beauty Vibe: косметика и ароматы из США.',
      h1: 'Избранное',
      lead: 'Избранное хранится в этом браузере — удобно вернуться к понравившимся товарам.',
      empty: 'В избранном пока пусто. Отметьте товары сердечком на витрине.',
      noscript: 'Избранное работает с включённым JavaScript.',
      clear: 'Очистить избранное',
    },
    p404: { title: 'Ссылка устарела', h1: 'Эта ссылка устарела', lead: 'Вся полка Beauty Vibe — на витрине, а менеджер поможет найти нужный товар.', home: 'На главную' },
  },

  en: {
    skip: 'Skip to content',
    demoLabel: 'Demo version',
    payNote: 'Demo version, payments are simulated.',
    seal: 'Delivered by RUUSA ✈',
    langSwitch: 'Русский',
    mainNav: 'Main menu',
    footerNav: 'Useful links',
    partner: 'Beauty Vibe × RUUSA: we buy cosmetics and fragrance in the U.S. for your order and bring them to Russia',
    footerAbout: 'Beauty Vibe is the beauty storefront of RUUSA. We buy each item at a U.S. store for your order, bring it to Russia, and hand it over via CDEK or Avito Delivery.',
    footerSmall: 'Brand names describe the products; illustrations are original artwork.',
    manager: 'Your manager will share all the details.',
    tg: { write: 'Message us on Telegram', short: 'Telegram', title: 'RUUSA on Telegram', channel: 'RUUSA channel', group: 'Shopper chat', bot: 'Helper bot' },
    nav: { home: 'Home', shop: 'Shop', edits: 'Edits', how: 'How it works', gift: 'Gifts', faq: 'FAQ', favorites: 'Favorites', legal: 'Customer information' },
    ruusa: { site: 'RUUSA website', track: 'Order status (RUUSA)', delivery: 'Shipping in Russia (RUUSA)' },
    countItems: (n) => `${n} ${n === 1 ? 'item' : 'items'}`,
    badge: { golden: 'Compact size', set: 'Set', solid: 'Solid texture', usOnly: 'U.S. release', special: 'Format on request' },
    estimate: 'estimate',
    from: 'from',
    inUs: 'at a U.S. store',
    prepayShort: '50% prepayment',
    deliveryShort: 'Shipping in Russia is paid separately.',
    order: 'Order',
    orderTg: 'Order on Telegram',
    split: {
      goodsUs: 'U.S. store price',
      work: 'RUUSA service ({m}%)',
      total: 'Item total, estimate',
      prepay: '50% prepayment',
    },
    fxSaved: 'Bank of Russia rate: {fx} RUB per $1 as of {date}',
    lead: {
      title: 'Send a request',
      intro: 'Tell us what you would like to order — a manager will contact you and confirm the items and the total.',
      what: 'What to buy',
      whatPh: 'For example: Rare Beauty Soft Pinch, shade Hope, 2 pcs',
      method: 'How to reach you',
      tg: 'Telegram',
      phone: 'Phone',
      contact: 'Your contact',
      contactPhTg: '@username',
      contactPhPhone: '+7 900 000-00-00',
      name: 'Name (optional)',
      consent: 'By sending a request, you agree to RUUSA processing your data to handle your order.',
      consentMore: 'Details',
      submit: 'Send request',
      honeypot: 'Leave this field empty',
    },
    index: {
      title: 'Cosmetics and fragrance from the U.S.',
      desc: 'Beauty Vibe × RUUSA: cosmetics and fragrance from U.S. stores, bought for your order. Shipping across Russia via CDEK or Avito Delivery.',
      eyebrow: 'Beauty Vibe × RUUSA',
      h1: 'Cosmetics and fragrance from the U.S. — made to order',
      lead: 'Pick your favorite American brands: we buy each item in the U.S. just for you, bring it to Russia, and hand it over via CDEK or Avito Delivery.',
      benefits: [
        'U.S. releases, gift sets, and niche fragrance',
        'Bought at U.S. stores for your order',
        'Hand-over via CDEK or Avito Delivery',
        'A manager on hand in Telegram',
      ],
      ctaShop: 'Browse the shop',
      sealNote: 'RUUSA brings orders from the U.S. to Russia.',
      subsTitle: 'Shelf sections',
      editsTitle: 'Edits',
      editsLead: 'Four edits with a short story behind every find.',
      editsAll: 'All edits',
      featTitle: 'On the shelf now',
      priceTitle: 'Clear pricing',
      priceLead: 'The price includes the U.S. store price at the Bank of Russia rate and the RUUSA service: purchase, delivery to Russia, and an order check.',
      priceExample: 'Example: {title}. The full breakdown is on the product page.',
      payTitle: 'Pay in two steps',
      pay: [
        '50% prepayment — once a manager confirms the order.',
        'The remaining 50% — when the order arrives in Russia.',
        'Shipping in Russia is paid separately at the CDEK or Avito Delivery rate.',
        'Every order is bought for the specific customer — your manager agrees on the items and the total with you up front.',
      ],
      ruusaTitle: 'Delivered by RUUSA',
      ruusaLead: 'RUUSA buys the item in the U.S., brings it to Russia, and hands it over via CDEK or Avito Delivery. Order status is easy to follow on the RUUSA website.',
    },
    shop: {
      title: 'Shop',
      desc: 'The Beauty Vibe shop: makeup, skincare, fragrance, and gift sets from the U.S. Prices are estimates at the Bank of Russia rate, 50% prepayment.',
      h1: 'Shop',
      lead: 'Cosmetics and fragrance from the U.S. Prices are estimates at the Bank of Russia rate; pay in two steps: 50% when you order and 50% on delivery.',
      filters: 'Filters',
      q: 'Search by name or brand',
      sub: 'Section',
      all: 'All sections',
      brand: 'Brand',
      allBrands: 'All brands',
      price: 'U.S. store price, $',
      from: 'from',
      to: 'to',
      flags: 'Features',
      golden: 'Compact size (up to 2 kg)',
      solid: 'Solid texture',
      sets: 'Sets',
      sort: 'Sort by',
      sortTrunk: 'Recommended',
      sortPriceAsc: 'Price: low to high',
      sortPriceDesc: 'Price: high to low',
      apply: 'Show results',
      reset: 'Reset',
      results: 'Products',
      count: (n, total) => `Showing ${n} of ${total}`,
      empty: 'Reset a few filters — or send a request, and a manager will find the item for you.',
      noscript: 'Filters and live-rate pricing run with JavaScript enabled. The full list below uses the saved rate.',
    },
    product: {
      title: 'Product',
      h1: 'Product',
      desc: 'Beauty Vibe product page: U.S. price, ruble estimate, and 50% prepayment.',
      crumbs: 'Breadcrumb',
      noscript: 'The product page is built with JavaScript. Every product and price is listed in the shop.',
    },
    edits: {
      title: 'Edits',
      h1: 'Edits',
      lead: 'Edits help you find the best of American shelves fast: U.S. releases, gift sets, niche fragrance, and compact favorites.',
      toc: 'Edits on this page',
    },
    how: {
      title: 'How ordering works',
      desc: 'How to order U.S. cosmetics and fragrance from Beauty Vibe: request, 50% prepayment, purchase in the U.S., and shipping in Russia.',
      h1: 'How ordering works',
      lead: 'We buy every item at a U.S. store just for your order and bring it to Russia.',
      steps: [
        { h: '1. Pick an item', p: 'The shop shows the U.S. price, a ruble estimate at the Bank of Russia rate, and the 50% prepayment.' },
        { h: '2. Send a request', p: 'Use the form on the site or Telegram. A manager will contact you and confirm the items and the total.', lead: true },
        { h: '3. 50% prepayment', p: 'Paid once the order is confirmed. The remaining 50% is due when the order arrives in Russia.', pay: true },
        { h: '4. Purchase in the U.S.', p: 'RUUSA buys the item at a U.S. store just for you.' },
        { h: '5. Delivery to Russia', p: 'RUUSA brings the order to Moscow and checks it against your request.' },
        { h: '6. Hand-over in Russia', p: 'Via CDEK or Avito Delivery. Shipping in Russia is paid separately at the carrier rate.', link: 'delivery.html', linkText: 'Shipping in Russia (RUUSA)' },
        { h: '7. Order status', p: 'Your order code makes it easy to follow the status on the RUUSA website and in Telegram.', link: 'track.html', linkText: 'Order status (RUUSA)' },
      ],
      partnerTitle: 'Who does what',
      partner: [
        'Beauty Vibe is the beauty storefront of RUUSA: we pick cosmetics and fragrance from the U.S. and tell you about them.',
        'RUUSA buys the item in the U.S., brings it to Russia, and hands it over to you via CDEK or Avito Delivery.',
      ],
      timingTitle: 'Timing and details',
      formulaTitle: 'How the estimate works',
      formula: 'Estimate = U.S. price × Bank of Russia rate × (1 + RUUSA service). The RUUSA service is 80–100% for cosmetics and 70–90% for fragrance. Prepayment is 50% of the item price.',
    },
    gift: {
      title: 'Gift certificates',
      desc: 'A Beauty Vibe × RUUSA gift certificate: the recipient picks any cosmetics or fragrance from the U.S.',
      h1: 'Gift certificates',
      lead: 'Give the gift of choice: a RUUSA certificate works on Beauty Vibe and the RUUSA website, so the recipient picks any cosmetics or fragrance from the U.S.',
      body: [
        'Send a request for a certificate with the amount and who it is for — a manager will prepare it and share the details.',
      ],
      cta: 'Certificates on the RUUSA website',
      formTitle: 'Certificate request',
      whatPh: 'For example: a 10,000 RUB certificate for a friend',
      setsTitle: 'A ready-made gift',
      setsLead: 'Lipstick, blush, and balm sets make easy gifts: several shades in one item.',
      setsLink: 'The Holiday sets edit',
    },
    faq: {
      title: 'FAQ',
      desc: 'Beauty Vibe answers about ordering U.S. cosmetics and fragrance: payment, shipping in Russia, and requests.',
      h1: 'FAQ',
      lead: 'A quick guide to ordering cosmetics and fragrance from the U.S.',
    },
    legal: {
      title: 'Customer information',
      desc: 'Beauty Vibe × RUUSA order terms: 50% prepayment, shipping in Russia, items bought for the customer, consent to personal data processing.',
      h1: 'Customer information',
      lead: 'Order terms and the full wording of all footnotes in one place.',
      termsTitle: 'Order terms',
      terms: [
        'A 50% prepayment is made once a manager confirms the order; the remaining 50% is paid when you receive the order in Russia.',
        'Shipping in Russia (CDEK or Avito Delivery) is paid separately at the carrier rate.',
        'Every order is bought in the U.S. for the specific customer, so your manager agrees on the items and the total with you before payment.',
        'Prices on the site are estimates at the Bank of Russia rate for the date shown; your manager confirms the exact amount in the request.',
      ],
      detailsTitle: 'Timing, documents, and returns',
      consentTitle: 'Consent to personal data processing',
      consent: [
        '✅ Consent to personal data processing. By continuing to use the RUUSA website, bot or Mini App and sending a request, you give RUUSA consent to process your data (name, Telegram contact or phone, request text) to contact you about the request and fulfil the order, including sharing it with the delivery service. Consent is valid until withdrawn: message the manager at @ruusa_bot or send /delete_my_data to the bot.',
      ],
      keyTitle: 'Key points for cosmetics and fragrance',
      allTitle: 'Footnotes *1–*15',
      siteTitle: 'How this site works',
      site: [
        'Requests from the site go to a RUUSA manager, who replies via Telegram or phone.',
        'Favorites are kept in your browser (localStorage, keys prefixed bvs:v0:).',
        'The Bank of Russia rate loads from the RUUSA server; while the connection recovers, the saved rate is shown with its date.',
        'Product illustrations are original artwork; brand names describe the products.',
      ],
    },
    favorites: {
      title: 'Favorites',
      desc: 'Your Beauty Vibe favorites: cosmetics and fragrance from the U.S.',
      h1: 'Favorites',
      lead: 'Favorites are kept in this browser, so it is easy to come back to the items you love.',
      empty: 'Your favorites list is empty for now. Tap the heart on any item in the shop.',
      noscript: 'Favorites run with JavaScript enabled.',
      clear: 'Clear favorites',
    },
    p404: { title: 'Link moved', h1: 'This link is out of date', lead: 'The full Beauty Vibe shelf is in the shop, and a manager is happy to help you find any item.', home: 'Go to the home page' },
  },
};

export const EDITS = [
  {
    id: 'only-us',
    match: (it) => it.tags.includes('not-in-ru-retail') || it.tags.includes('viral'),
    sort: (a, b) => a.price_usd_ref - b.price_usd_ref,
    ru: {
      title: 'Только в США',
      teaser: 'Вирусные новинки и бренды с американских полок.',
      intro: 'Здесь собраны вирусные запуски и бренды, которые первыми появляются на американских полках: тинты Rhode, пудры Hourglass, мускусный аромат Phlur и ванильный Kayali. Мы следим за новинками и добавляем их в подборку, как только они становятся хитами. Выберите любимый оттенок или аромат, оставьте заявку — менеджер подтвердит состав и сумму, а RUUSA выкупит товар в США специально для вас.',
    },
    en: {
      title: 'Only in the U.S.',
      teaser: 'Viral launches and brands from American shelves.',
      intro: 'This edit gathers viral launches and brands that land on American shelves first: Rhode tints, Hourglass powders, the musky Phlur scent, and Kayali vanilla. We watch new releases and add them here as soon as they become favorites. Pick a shade or a scent you love and send a request — a manager will confirm the items and the total, and RUUSA will buy the item in the U.S. just for you.',
    },
  },
  {
    id: 'holiday-sets',
    match: (it) => it.tags.includes('set') && it.tags.includes('gift') && !it.not_in_trunk,
    sort: (a, b) => a.price_usd_ref - b.price_usd_ref,
    ru: {
      title: 'Новогодние наборы',
      teaser: 'Несколько оттенков в одной позиции — удобно дарить.',
      intro: 'Наборы — готовый подарок: несколько оттенков или вкусов одного любимого средства в одной позиции. Помады Charlotte Tilbury, румяна Rare Beauty, бальзамы Summer Fridays и маски Laneige легко разделить между подругами или оставить себе на весь сезон. Все наборы компактные, их удобно упаковать и подарить. Выберите набор, оставьте заявку, а менеджер подскажет оттенки и подтвердит сумму. Все подробности уточняйте у менеджера.',
    },
    en: {
      title: 'Holiday sets',
      teaser: 'Several shades in one item — easy to give.',
      intro: 'Sets make a ready-made gift: several shades or flavors of one beloved product in a single item. Charlotte Tilbury lipsticks, Rare Beauty blush, Summer Fridays balms, and Laneige masks are easy to share with friends or keep for the whole season. Every set is compact, easy to wrap, and easy to give. Pick a set, send a request, and a manager will suggest shades and confirm the total. Your manager will share all the details.',
    },
  },
  {
    id: 'niche',
    match: (it) => it.tags.includes('niche') || ['kilian-love-dont-be-shy-50', 'pdm-delina-75'].includes(it.slug),
    sort: (a, b) => b.price_usd_ref - a.price_usd_ref,
    ru: {
      title: 'Нишевая парфюмерия',
      teaser: 'Ароматы небольших парфюмерных домов и классика ниши.',
      intro: 'Ароматы небольших парфюмерных домов и признанная классика нишевого сегмента: древесные, фиговые, цветочные и амбровые композиции. Le Labo, Maison Francis Kurkdjian, Byredo, Diptyque, Kilian и Parfums de Marly — в объёмах, которые любят в США. Каждый флакон RUUSA выкупает под ваш заказ и бережно упаковывает. Цена — ориентир по курсу ЦБ, а точную сумму менеджер подтвердит в заявке.',
    },
    en: {
      title: 'Niche fragrance',
      teaser: 'Scents from small perfume houses and niche classics.',
      intro: 'Scents from small perfume houses and established classics of the niche segment: woody, fig, floral, and amber compositions. Le Labo, Maison Francis Kurkdjian, Byredo, Diptyque, Kilian, and Parfums de Marly come in the sizes American shoppers love. RUUSA buys every bottle for your order and packs it with care. The price is an estimate at the Bank of Russia rate, and a manager confirms the exact total in your request.',
    },
  },
  {
    id: 'golden-zone',
    match: (it) => it.golden_zone && !it.not_in_trunk,
    sort: (a, b) => b.trunk_score - a.trunk_score || a.slug.localeCompare(b.slug),
    limit: 8,
    ru: {
      title: 'Компактные хиты',
      teaser: 'Лёгкие и компактные любимцы, которые быстро едут к вам.',
      intro: 'Компактные хиты — лёгкие вещи весом до 2 килограммов и размером до 30×20×10 сантиметров. Их удобно упаковать и быстро включить в ближайшую доставку, поэтому они стоят первыми в рекомендациях витрины. Здесь помады, румяна, сыворотки и ароматы, которые помещаются в косметичку и радуют каждый день. Выберите товар и оставьте заявку — менеджер подтвердит состав и сумму и расскажет о следующих шагах.',
    },
    en: {
      title: 'Compact favorites',
      teaser: 'Light, compact favorites that travel to you fast.',
      intro: 'Compact favorites are light items that weigh up to 2 kilograms and measure up to 30×20×10 centimeters. They are easy to pack and quick to add to the next delivery, which is why they lead the shop recommendations. You will find lipsticks, blush, serums, and fragrances that fit a makeup bag and bring joy every day. Pick an item and send a request — a manager will confirm the items and the total and walk you through the next steps.',
    },
  },
];

// FAQ: { manager: true } — ответ сводится к «Все подробности уточняйте у менеджера» + кнопки заявки и Telegram.
export const FAQ = [
  {
    id: 'goods',
    ru: { title: 'О товарах' },
    en: { title: 'About the products' },
    items: [
      {
        ru: { q: 'Где вы покупаете товары?', a: ['В американских магазинах брендов и крупных сетях США — специально под ваш заказ.'] },
        en: { q: 'Where do you buy the products?', a: ['At U.S. brand stores and major American retailers — just for your order.'] },
      },
      {
        ru: { q: 'Как узнать срок годности?', a: ['Менеджер сверит дату при покупке и при приёмке заказа в Москве.', 'Подсказка: значок открытой баночки (например, 12M) показывает, сколько месяцев средство служит после вскрытия.'] },
        en: { q: 'How do I know the expiration date?', a: ['Your manager checks the date at purchase and again when the order arrives in Moscow.', 'A tip: the open-jar symbol (for example, 12M) shows how many months a product lasts after opening.'] },
      },
      {
        ru: { q: 'Что значит «Сухая текстура»?', a: ['Помада, пудра, бальзамы и другие средства в твёрдой форме. Их легко упаковать и быстро отправить.'] },
        en: { q: 'What does "Solid texture" mean?', a: ['Lipstick, powder, balms, and other products in solid form. They are easy to pack and quick to ship.'] },
      },
      {
        ru: { q: 'Можно ли заказать любой товар из американского магазина?', a: ['Да. Опишите товар в заявке — менеджер найдёт его в американских магазинах и пришлёт расчёт.'] },
        en: { q: 'Can I order any item from a U.S. store?', a: ['Yes. Describe the item in your request — a manager will find it at U.S. stores and send you a quote.'] },
      },
    ],
  },
  {
    id: 'order',
    ru: { title: 'Заказ и оплата' },
    en: { title: 'Ordering and payment' },
    items: [
      {
        ru: { q: 'Как оформить заказ?', a: ['Оставьте заявку на сайте или напишите в Telegram. Менеджер свяжется с вами и подтвердит состав и сумму.'] },
        en: { q: 'How do I place an order?', a: ['Send a request on the site or message us on Telegram. A manager will contact you and confirm the items and the total.'] },
      },
      {
        ru: { q: 'Как проходит оплата?', a: ['В два этапа: предоплата 50% после подтверждения заказа и остаток 50% при получении в России.'] },
        en: { q: 'How does payment work?', a: ['In two steps: a 50% prepayment once the order is confirmed and the remaining 50% on delivery in Russia.'] },
      },
      {
        ru: { q: 'Сколько стоит доставка по России?', a: ['Доставка по РФ оплачивается отдельно по тарифу СДЭК или Авито Доставки — менеджер рассчитает её для вашего города.'] },
        en: { q: 'How much is shipping in Russia?', a: ['Shipping in Russia is paid separately at the CDEK or Avito Delivery rate — your manager will calculate it for your city.'] },
      },
      {
        ru: { q: 'Как считается цена?', a: ['Ориентир = цена в США × курс ЦБ РФ × (1 + сервис RUUSA). Точную сумму менеджер подтвердит в заявке.'] },
        en: { q: 'How is the price calculated?', a: ['Estimate = U.S. price × Bank of Russia rate × (1 + RUUSA service). Your manager confirms the exact total in the request.'] },
      },
    ],
  },
  {
    id: 'details',
    ru: { title: 'Сроки, документы и возвраты' },
    en: { title: 'Timing, documents, and returns' },
    items: [
      { ru: { q: 'Когда приедет заказ?', a: [], manager: true }, en: { q: 'When will my order arrive?', a: [], manager: true } },
      { ru: { q: 'Какие документы есть на товар?', a: [], manager: true }, en: { q: 'What documents come with the item?', a: [], manager: true } },
      { ru: { q: 'Как вернуть товар?', a: [], manager: true }, en: { q: 'How do returns work?', a: [], manager: true } },
      { ru: { q: 'Можно ли заказать крупный флакон или литровый формат?', a: ['Да, менеджер подберёт удобный вариант.'], manager: true }, en: { q: 'Can I order a large bottle or a one-liter size?', a: ['Yes, your manager will suggest a convenient option.'], manager: true } },
    ],
  },
  {
    id: 'data',
    ru: { title: 'Заявка и данные' },
    en: { title: 'Requests and data' },
    items: [
      {
        ru: { q: 'Какие данные нужны для заявки?', a: ['Только контакт для связи — Telegram или телефон — и, по желанию, имя. Отправляя заявку, вы даёте согласие на обработку персональных данных.'], consent: true },
        en: { q: 'What data does a request need?', a: ['Just a contact — Telegram or phone — and, optionally, your name. By sending a request, you agree to the processing of your personal data.'], consent: true },
      },
      {
        ru: { q: 'Что будет после отправки заявки?', a: ['Вы получите код заявки вида L-XXXXXX. Менеджер свяжется с вами, а в Telegram-боте RUUSA заявку удобно продолжить по этому коду.'] },
        en: { q: 'What happens after I send a request?', a: ['You get a request code like L-XXXXXX. A manager will contact you, and you can continue the request by that code in the RUUSA Telegram bot.'] },
      },
    ],
  },
];

// Пояснения к сноскам на странице «Информация для клиентов».
export const LEGAL_NOTES = {
  5: {
    ru: { h: 'Документы на косметику', p: 'Каждая косметическая и парфюмерная позиция для продажи в России сопровождается документами соответствия и кодами маркировки. Все подробности уточняйте у менеджера.' },
    en: { h: 'Documents for cosmetics', p: 'Every cosmetics and fragrance item sold in Russia comes with conformity documents and labeling codes. Your manager will share all the details.' },
  },
  8: {
    ru: { h: 'Перевозка ароматов', p: 'Парфюмерию и аэрозоли перевозят по авиационным правилам; менеджер подберёт удобный формат флакона.' },
    en: { h: 'Shipping fragrance', p: 'Fragrances and aerosols travel under aviation rules; your manager will suggest a convenient bottle size.' },
  },
  10: {
    ru: { h: 'Бренды и изображения', p: 'Названия брендов указаны для описания товара; иллюстрации на сайте — авторские.' },
    en: { h: 'Brands and images', p: 'Brand names describe the products; illustrations on the site are original artwork.' },
  },
  2: {
    ru: { p: 'Ориентир = цена в магазине США × курс ЦБ РФ × (1 + сервис RUUSA); доставка по РФ оплачивается отдельно.' },
    en: { p: 'Estimate = U.S. store price × Bank of Russia rate × (1 + RUUSA service); shipping in Russia is paid separately.' },
  },
};

// Формулировки сносок, уточнённые для Beauty Vibe (сайт принимает заявки с контактом).
export const FOOTNOTE_OVERRIDES = {
  6: {
    ru: 'Контакт из заявки используется только для связи по заказу; обработка персональных данных — по 152-ФЗ, с согласия клиента.',
    en: 'The contact from a request is used only to reach you about the order; personal data is processed under Federal Law 152-FZ with the customer\'s consent.',
  },
};

// Описания товаров в бьюти-витрине (замены формулировок из общего каталога RUUSA).
export function cleanDesc(text, lang) {
  let s = String(text);
  if (lang === 'ru') {
    s = s.replace(/Набор из (\d+) шт\., чтобы позиция была не дешевле \$90\./, 'Набор из $1 шт. — удобный формат для заказа.');
    s = s.replace(' (аэрозоль не используется)', ' с помпой-распылителем');
    s = s.replace(/^Демо-пример ограничения:.*$/, 'Салонный литровый формат — менеджер подберёт удобный вариант доставки.');
  } else {
    s = s.replace(/Bundle of (\d+) so the item meets the \$90 minimum\./, 'A bundle of $1 — a convenient size to order.');
    s = s.replace(' (non-aerosol pump)', ' with a pump spray');
    s = s.replace(/^Demo limit example:.*$/, 'Salon one-liter size — your manager will suggest a convenient shipping option.');
    s = s.replace('orange blossom notes', 'orange flower notes');
  }
  return s;
}
