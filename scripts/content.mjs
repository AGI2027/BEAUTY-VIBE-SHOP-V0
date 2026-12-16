// Тексты витрины Beauty Vibe. RU — основной, EN — американский английский.
// Правила PROMPT Z: только позитив и выгоды, утвердительные формулировки, без ДЕМО-ярлыков на клиентских экранах (D50); режим — одна строка на legal.html.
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
    askManager: 'Все подробности уточняйте у менеджера.',
    seal: 'Доставляет RUUSA ✈',
    langSwitch: 'English',
    mainNav: 'Основное меню',
    footerNav: 'Полезное',
    partner: 'Beauty Vibe × RUUSA: выкупаем косметику и ароматы в США под ваш заказ и привозим в Россию',
    footerAbout: 'Beauty Vibe — бьюти-витрина RUUSA. Выкупаем товар в американских магазинах под ваш заказ, привозим в Россию и передаём через СДЭК или Авито Доставку.',
    footerSmall: 'Названия брендов указаны для описания товаров; иллюстрации — авторские.',
    manager: 'Все подробности уточняйте у менеджера.',
    tg: { write: 'Написать менеджеру', short: 'Telegram', title: 'Мы в Telegram', channel: 'Канал Beauty Vibe', channelRu: 'Канал RUUSA', group: 'Чат покупателей', bot: 'Бот Beauty Vibe' },
    nav: { home: 'Главная', shop: 'Витрина', edits: 'Подборки', how: 'Как это работает', gift: 'Подарки', faq: 'Вопросы', favorites: 'Избранное', calc: 'Калькулятор', track: 'Статус заказа', compare: 'Сравнение', legal: 'Информация для клиентов' },
    ruusa: { site: 'Сайт RUUSA', hub: 'Все магазины RUUSA', track: 'Статус заказа (RUUSA)', delivery: 'Доставка по РФ (RUUSA)' },
    channels: { title: 'Связь с RUUSA', note: 'Всё можно сделать прямо на сайте: заявка, расчёт, статус заказа и чат с Русланом — ИИ-менеджером. Telegram и другие каналы — дополнительно, как вам удобнее.', chat: 'Чат с Русланом' },
    share: 'Поделиться', ask: 'Спросить Руслана', compareBtn: 'Сравнить',
    calc: {
      url: 'Ссылка на товар в магазине США (по желанию)', urlHint: 'Вставьте ссылку — узнаем магазин и подставим раздел и типичный вес.',
      weight: 'Вес в упаковке', unit: 'Единица', kg: 'кг', lb: 'фунты',
      rtype: 'Тип товара для доставки', rtypes: [['general', 'Косметика и уход'], ['perfume', 'Парфюм'], ['aerosol', 'Аэрозоль, спрей']],
      route: 'Маршрут доставки из США',
      linkLabel: 'Вставьте ссылку — получите расчёт', linkBtn: 'Рассчитать', linkHint: 'Sephora, Ulta, Amazon и другие магазины США — подставим раздел и вес.',
      title: 'Калькулятор стоимости', desc: 'Калькулятор Beauty Vibe × RUUSA: ориентир стоимости косметики и ароматов из США в рублях по курсу ЦБ РФ, предоплата 50%.',
      h1: 'Калькулятор стоимости', lead: 'Укажите цену товара в американском магазине — покажем ориентир в рублях по курсу ЦБ РФ и сумму предоплаты.',
      usd: 'Цена в магазине США, $', sub: 'Раздел', calc: 'Рассчитать', usdErr: 'Укажите цену от 1 до 5000 $.',
      note: 'Ориентир по курсу ЦБ РФ. Доставка по РФ оплачивается отдельно. Все подробности уточняйте у менеджера.',
      result: 'Ориентир стоимости', server: 'Расчёт подтверждён сервером RUUSA.', order: 'Оставить заявку с этим расчётом',
    },
    track: {
      title: 'Статус заказа и ближайший рейс', desc: 'Статус заявки L-… или заказа RU-… Beauty Vibe × RUUSA по коду и дата ближайшего рейса из США в Россию.',
      h1: 'Статус заказа', lead: 'Введите код заявки (L-XXXXXX) или заказа (RU-XXXXXX) — покажем текущий этап.',
      code: 'Код заявки или заказа', ph: 'L-AB12CD или RU-AB12CD', btn: 'Показать статус', bad: 'Проверьте код: L-XXXXXX или RU-XXXXXX.',
      loading: 'Загружаем статус…', status: 'Статус:', notFound: 'Код ещё обновляется в системе. Проверьте его или спросите Руслана в чате.',
      offline: 'Сервер статусов сейчас не отвечает. Попробуйте через минуту — или напишите нам в удобный канал.',
      history: 'История', recent: 'Ваши коды:',
      flightH: 'Ближайший рейс', flightLoading: 'Уточняем дату ближайшего рейса…', flightDate: 'Вылет из США: {d}', flightRoute: 'США → Москва, затем СДЭК или Авито Доставка по России.',
      flightFallback: 'Рейсы 2–4 раза в месяц — менеджер назовёт ближайшую дату.', flightMore: 'Все рейсы на сайте RUUSA',
    },
    compare: {
      title: 'Сравнение товаров', desc: 'Сравнение косметики и ароматов Beauty Vibe: цена, объём, вес и формат упаковки рядом.',
      h1: 'Сравнение товаров', lead: 'Добавляйте до 4 товаров кнопкой «Сравнить» — параметры появятся рядом. Список хранится в этом браузере.',
      empty: 'Нажмите «Сравнить» на карточке товара, чтобы добавить его сюда.', clear: 'Очистить сравнение', remove: 'Убрать',
      price: 'Цена в США', rub: 'Итого за товар, ориентир', volume: 'Объём', weight: 'Вес', dims: 'Размер упаковки', golden: 'Компактный формат', sub: 'Раздел',
      full: 'В сравнении уже 4 товара — уберите один, чтобы добавить новый.', yes: 'да', no: '—', open: 'Открыть',
    },
    faqSearch: { label: 'Поиск по вопросам', ph: 'Например: оплата', none: 'Руслан ответит на любой вопрос в чате.', count: 'Найдено: {n}' },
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
      methodHint: 'Выберите удобный способ — менеджер ответит там, где вам удобно.',
      channel: 'Способ связи', contact: 'Ник или номер', contactPh: '@username или +7 900 000-00-00',
      tg: 'Telegram', wa: 'WhatsApp*¹', max: 'MAX', phone: 'Телефон',
      name: 'Имя (по желанию)',
      privacy: 'Заботимся о вашей конфиденциальности. Ваши данные используем только для связи по заявке и вашего заказа*².',
      leadFn: '*¹ WhatsApp — сервис компании Meta Platforms Inc.; см. п. 9.3 · *² см. п. 10.3',
      chat: 'Спросить Руслана в чате',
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
      cards: 'Подарочные карты Sephora и Ulta Beauty*¹, а также Apple Gift Card*² — в каталоге RUUSA.',
      cardsCta: 'Подарочные карты в каталоге RUUSA',
      cardsFn: '*¹ см. п. 11.4 · *² см. п. 11.3',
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
      lead: 'Здесь собраны условия заказа и пояснения к сноскам витрины.',
      mode: 'Сайт работает в тестовом режиме, оформление заказов подтверждает менеджер.',
      termsTitle: 'Условия заказа',
      terms: [
        'Предоплата 50% вносится после того, как менеджер подтвердит заказ; остаток 50% — при получении заказа в России*¹.',
        'Доставка по РФ (СДЭК или Авито Доставка) оплачивается отдельно по тарифу перевозчика*².',
        'Каждый заказ выкупается в США под конкретного клиента, поэтому состав и сумму менеджер согласует с вами до оплаты.',
        'Цены на сайте — ориентир по курсу ЦБ РФ на дату расчёта*³; точную сумму менеджер подтверждает в заявке.',
      ],
      termsFn: '*¹ см. п. 8.4 · *² см. п. 12.7 · *³ см. п. 8.3',
      detailsTitle: 'Сроки, документы и возвраты',
      consentTitle: 'Согласие на обработку персональных данных',
      consent: [
        'Продолжая пользоваться сайтом, ботом или Mini App RUUSA и отправляя заявку, вы даёте RUUSA согласие на обработку ваших данных (имя, контакт в Telegram или телефон, текст заявки) для связи по заявке и выполнения заказа, включая передачу службе доставки. Заботимся о вашей конфиденциальности. Ваши данные используем только для связи по заявке и вашего заказа*. ✅',
      ],
      consentFn: '* см. п. 10.3',
      keyTitle: 'Главное для косметики и парфюмерии',
      allTitle: 'Пояснения к сноскам',
      allLead: 'Знак * в тексте витрины ведёт к пункту из списка ниже.',
      see: 'см. п.', clause: 'п.',
      siteTitle: 'Как устроен этот сайт',
      site: [
        'Заявки с сайта передаются менеджеру RUUSA; ответ приходит в Telegram или по телефону.',
        'Избранное хранится в вашем браузере (localStorage, ключи с префиксом bvs:v0:).',
        'Курс ЦБ подгружается с сервера RUUSA; пока связь восстанавливается, показан сохранённый курс с датой.',
        'Иллюстрации товаров — авторские; названия брендов указаны для описания товаров*.',
      ],
      siteFn: '* см. п. 7.11, 7.12',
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
    askManager: 'Ask your manager for all the details.',
    seal: 'Delivered by RUUSA ✈',
    langSwitch: 'Русский',
    mainNav: 'Main menu',
    footerNav: 'Useful links',
    partner: 'Beauty Vibe × RUUSA: we buy cosmetics and fragrance in the U.S. for your order and bring them to Russia',
    footerAbout: 'Beauty Vibe is the beauty storefront of RUUSA. We buy each item at a U.S. store for your order, bring it to Russia, and hand it over via CDEK or Avito Delivery.',
    footerSmall: 'Brand names describe the products; illustrations are original artwork.',
    manager: 'Your manager will share all the details.',
    tg: { write: 'Message a manager', short: 'Telegram', title: 'Find us on Telegram', channel: 'Beauty Vibe channel', channelRu: 'RUUSA channel', group: 'Shopper chat', bot: 'Beauty Vibe bot' },
    nav: { home: 'Home', shop: 'Shop', edits: 'Edits', how: 'How it works', gift: 'Gifts', faq: 'FAQ', favorites: 'Favorites', calc: 'Calculator', track: 'Order status', compare: 'Compare', legal: 'Customer information' },
    ruusa: { site: 'RUUSA website', hub: 'All RUUSA stores', track: 'Order status (RUUSA)', delivery: 'Shipping in Russia (RUUSA)' },
    channels: { title: 'Contact RUUSA', note: 'You can do everything right on the site: send a request, get a quote, check your order status, and chat with Ruslan, our AI manager. Telegram and other channels are extra options, whichever you prefer.', chat: 'Chat with Ruslan' },
    share: 'Share', ask: 'Ask Ruslan', compareBtn: 'Compare',
    calc: {
      url: 'Link to the item in a U.S. store (optional)', urlHint: 'Paste a link and we will recognise the store and fill in the category and a typical weight.',
      weight: 'Packed weight', unit: 'Unit', kg: 'kg', lb: 'lb',
      rtype: 'Item type for shipping', rtypes: [['general', 'Cosmetics and care'], ['perfume', 'Fragrance'], ['aerosol', 'Aerosol, spray']],
      route: 'Shipping route from the U.S.',
      linkLabel: 'Paste a link, get an estimate', linkBtn: 'Estimate', linkHint: 'Sephora, Ulta, Amazon and other U.S. stores: we fill in the category and weight.',
      title: 'Price calculator', desc: 'Beauty Vibe × RUUSA calculator: an estimate in rubles for cosmetics and fragrance from the U.S. at the Bank of Russia rate, 50% prepayment.',
      h1: 'Price calculator', lead: 'Enter the U.S. store price — we show an estimate in rubles at the Bank of Russia rate and the prepayment amount.',
      usd: 'U.S. store price, $', sub: 'Category', calc: 'Calculate', usdErr: 'Enter a price from $1 to $5,000.',
      note: 'Estimate at the Bank of Russia rate. Shipping in Russia is paid separately. Your manager will share all the details.',
      result: 'Estimated cost', server: 'Quote confirmed by the RUUSA server.', order: 'Send a request with this quote',
    },
    track: {
      title: 'Order status and next flight', desc: 'Check a Beauty Vibe × RUUSA request L-… or order RU-… by code and see the next flight date from the U.S. to Russia.',
      h1: 'Order status', lead: 'Enter your request code (L-XXXXXX) or order code (RU-XXXXXX) to see the current stage.',
      code: 'Request or order code', ph: 'L-AB12CD or RU-AB12CD', btn: 'Show status', bad: 'Please check the code: L-XXXXXX or RU-XXXXXX.',
      loading: 'Loading status…', status: 'Status:', notFound: 'This code is still updating in our system. Check it or ask Ruslan in chat.',
      offline: 'The status server is not responding right now. Try again in a minute — or message us in any channel.',
      history: 'History', recent: 'Your codes:',
      flightH: 'Next flight', flightLoading: 'Checking the next flight date…', flightDate: 'Departs the U.S.: {d}', flightRoute: 'U.S. → Moscow, then CDEK or Avito Delivery across Russia.',
      flightFallback: 'Flights run 2–4 times a month — your manager will share the next date.', flightMore: 'All flights on the RUUSA website',
    },
    compare: {
      title: 'Compare items', desc: 'Compare Beauty Vibe cosmetics and fragrance side by side: price, volume, weight, and package size.',
      h1: 'Compare items', lead: 'Add up to 4 items with the Compare button to see them side by side. The list is saved in this browser.',
      empty: 'Tap Compare on any item card to add it here.', clear: 'Clear comparison', remove: 'Remove',
      price: 'U.S. price', rub: 'Item total, estimate', volume: 'Volume', weight: 'Weight', dims: 'Package size', golden: 'Compact size', sub: 'Category',
      full: 'You already compare 4 items — remove one to add another.', yes: 'yes', no: '—', open: 'Open',
    },
    faqSearch: { label: 'Search questions', ph: 'For example: payment', none: 'Ruslan answers any question in chat.', count: 'Found: {n}' },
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
      methodHint: 'Pick the channel you like — a manager will reply there.',
      channel: 'Contact method', contact: 'Username or number', contactPh: '@username or +1 555 000 0000',
      tg: 'Telegram', wa: 'WhatsApp*¹', max: 'MAX', phone: 'Phone',
      name: 'Name (optional)',
      privacy: 'We care about your privacy. We use your data only to contact you about your request and fulfil your order*².',
      leadFn: '*¹ WhatsApp is a service of Meta Platforms Inc.; see section 9.3 · *² see section 10.3',
      chat: 'Ask Ruslan in chat',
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
      cards: 'Sephora and Ulta Beauty gift cards*¹, plus Apple Gift Card*², are in the RUUSA catalog.',
      cardsCta: 'Gift cards in the RUUSA catalog',
      cardsFn: '*¹ see section 11.4 · *² see section 11.3',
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
      lead: 'Order terms and the notes behind the storefront footnotes in one place.',
      mode: 'The site runs in test mode; a manager confirms every order.',
      termsTitle: 'Order terms',
      terms: [
        'A 50% prepayment is made once a manager confirms the order; the remaining 50% is paid when you receive the order in Russia*¹.',
        'Shipping in Russia (CDEK or Avito Delivery) is paid separately at the carrier rate*².',
        'Every order is bought in the U.S. for the specific customer, so your manager agrees on the items and the total with you before payment.',
        'Prices on the site are estimates at the Bank of Russia rate for the date shown*³; your manager confirms the exact amount in the request.',
      ],
      termsFn: '*¹ see section 8.4 · *² see section 12.7 · *³ see section 8.3',
      detailsTitle: 'Timing, documents, and returns',
      consentTitle: 'Consent to personal data processing',
      consent: [
        'By continuing to use the RUUSA website, bot or Mini App and sending a request, you give RUUSA consent to process your data (name, Telegram contact or phone, request text) to contact you about the request and fulfil the order, including sharing it with the delivery service. We care about your privacy. We use your data only to contact you about your request and fulfil your order*. ✅',
      ],
      consentFn: '* see section 10.3',
      keyTitle: 'Key points for cosmetics and fragrance',
      allTitle: 'Footnote notes',
      allLead: 'A * in the storefront text points to a section in the list below.',
      see: 'see section', seeMany: 'see sections', clause: 'Section',
      siteTitle: 'How this site works',
      site: [
        'Requests from the site go to a RUUSA manager, who replies via Telegram or phone.',
        'Favorites are kept in your browser (localStorage, keys prefixed bvs:v0:).',
        'The Bank of Russia rate loads from the RUUSA server; while the connection recovers, the saved rate is shown with its date.',
        'Product illustrations are original artwork; brand names describe the products*.',
      ],
      siteFn: '* see sections 7.11, 7.12',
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
// FAQ beauty-витрины: базовые вопросы + частые вопросы из BZ/80-OPERATIONS/CUSTOMER-FAQ-CORPUS.md (S4).
// Без цифр, кроме предоплаты 50%; страны — только Россия и США.
export const FAQ = [
  {
    "id": "goods",
    "ru": {
      "title": "О товарах"
    },
    "en": {
      "title": "About the products"
    },
    "items": [
      {
        "ru": {
          "q": "Это оригинал?",
          "a": [
            "Да, мы покупаем только на официальных сайтах брендов и в крупных бьюти-магазинах США — Sephora, Ulta и других*."
          ],
          "fn": "* см. п. 7.10"
        },
        "en": {
          "q": "Is it the original?",
          "a": [
            "Yes, we only buy from official brand websites and major US beauty stores such as Sephora, Ulta and others*."
          ],
          "fn": "* see section 7.10"
        }
      },
      {
        "ru": {
          "q": "Где вы покупаете товары?",
          "a": [
            "В американских магазинах брендов и крупных сетях США — специально под ваш заказ."
          ]
        },
        "en": {
          "q": "Where do you buy the products?",
          "a": [
            "At US brand stores and major American retailers, just for your order."
          ]
        }
      },
      {
        "ru": {
          "q": "Пришлёте чек из магазина?",
          "a": [
            "Да, по запросу пришлём чек или подтверждение заказа из магазина."
          ]
        },
        "en": {
          "q": "Will you send the store receipt?",
          "a": [
            "Yes, on request we send the receipt or the store’s order confirmation."
          ]
        }
      },
      {
        "ru": {
          "q": "Можно фото товара перед отправкой?",
          "a": [
            "Да, по запросу пришлём фото товара."
          ]
        },
        "en": {
          "q": "Can I see a photo of the item before it ships?",
          "a": [
            "Yes, we send a photo of the item on request."
          ]
        }
      },
      {
        "ru": {
          "q": "Как узнать срок годности?",
          "a": [
            "Менеджер сверит дату при покупке и при приёмке заказа в Москве.",
            "Подсказка: значок открытой баночки показывает, сколько месяцев средство служит после вскрытия."
          ]
        },
        "en": {
          "q": "How do I know the expiration date?",
          "a": [
            "Your manager checks the date at purchase and again when the order arrives in Moscow.",
            "A tip: the open-jar symbol shows how many months a product lasts after opening."
          ]
        }
      },
      {
        "ru": {
          "q": "Что значит «Сухая текстура»?",
          "a": [
            "Помада, пудра, бальзамы и другие средства в твёрдой форме. Их легко упаковать и быстро отправить."
          ]
        },
        "en": {
          "q": "What does \"Solid texture\" mean?",
          "a": [
            "Lipstick, powder, balms, and other products in solid form. They are easy to pack and quick to ship."
          ]
        }
      },
      {
        "ru": {
          "q": "Можно ли привезти духи?",
          "a": [
            "Пришлите ссылку на конкретный аромат — проверим, сможем ли привезти, и подскажем удобный объём."
          ]
        },
        "en": {
          "q": "Can you bring perfume?",
          "a": [
            "Send a link to the exact fragrance, and we will check whether we can bring it and suggest a convenient size."
          ]
        }
      },
      {
        "ru": {
          "q": "А аэрозоль, лак для волос или спрей?",
          "a": [
            "Пришлите ссылку — проверим, можно ли его привезти."
          ]
        },
        "en": {
          "q": "What about aerosols, hairspray or sprays?",
          "a": [
            "Send a link, and we will check whether it can be brought."
          ]
        }
      },
      {
        "ru": {
          "q": "Можно ли заказать крупный флакон или литровый формат?",
          "a": [
            "Да, менеджер подберёт удобный вариант."
          ],
          "manager": true
        },
        "en": {
          "q": "Can I order a large bottle or a liter size?",
          "a": [
            "Yes, your manager will find a convenient option."
          ],
          "manager": true
        }
      },
      {
        "ru": {
          "q": "Можно ли заказать любой товар из американского магазина?",
          "a": [
            "Да. Вставьте ссылку в калькулятор или опишите товар в заявке — менеджер пришлёт расчёт."
          ]
        },
        "en": {
          "q": "Can I order any item from a US store?",
          "a": [
            "Yes. Paste a link into the calculator or describe the item in your request, and a manager will send you a quote."
          ]
        }
      }
    ]
  },
  {
    "id": "order",
    "ru": {
      "title": "Заказ и оплата"
    },
    "en": {
      "title": "Ordering and payment"
    },
    "items": [
      {
        "ru": {
          "q": "Как оформить заказ?",
          "a": [
            "Оставьте заявку на сайте или напишите Руслану в чат. Менеджер свяжется с вами и подтвердит состав и сумму."
          ]
        },
        "en": {
          "q": "How do I place an order?",
          "a": [
            "Send a request on the site or message Ruslan in chat. A manager will contact you and confirm the items and the total."
          ]
        }
      },
      {
        "ru": {
          "q": "Сколько будет стоить с доставкой?",
          "a": [
            "Пришлите ссылку — посчитаем итоговую сумму в рублях с выкупом и доставкой, всё заранее."
          ]
        },
        "en": {
          "q": "How much will it cost with delivery?",
          "a": [
            "Send a link and we will work out the total in rubles, including the purchase and delivery, in advance."
          ]
        }
      },
      {
        "ru": {
          "q": "Как считается цена?",
          "a": [
            "Цена в США по курсу ЦБ РФ плюс сервис RUUSA. Калькулятор покажет ориентир, точную сумму менеджер подтвердит в заявке."
          ]
        },
        "en": {
          "q": "How is the price calculated?",
          "a": [
            "The US price at the Bank of Russia rate plus the RUUSA service. The calculator gives an estimate; your manager confirms the exact total in the request."
          ]
        }
      },
      {
        "ru": {
          "q": "Есть ли скрытые платежи?",
          "a": [
            "Итоговую сумму мы называем до оплаты, и она остаётся неизменной; изменить её можно только с вашего согласия."
          ]
        },
        "en": {
          "q": "Are there any hidden fees?",
          "a": [
            "We name the total before you pay, and it stays the same; it changes only with your consent."
          ]
        }
      },
      {
        "ru": {
          "q": "Как проходит оплата?",
          "a": [
            "В два этапа: предоплата 50% после подтверждения заказа и остаток 50% при получении в России."
          ]
        },
        "en": {
          "q": "How does payment work?",
          "a": [
            "In two steps: a 50% prepayment once the order is confirmed and the remaining 50% on delivery in Russia."
          ]
        }
      },
      {
        "ru": {
          "q": "Сколько стоит доставка по России?",
          "a": [
            "Доставка по РФ оплачивается отдельно по тарифу СДЭК или Авито Доставки — менеджер рассчитает её для вашего города."
          ]
        },
        "en": {
          "q": "How much is shipping in Russia?",
          "a": [
            "Shipping in Russia is paid separately at the CDEK or Avito Delivery rate; your manager will calculate it for your city."
          ]
        }
      },
      {
        "ru": {
          "q": "Можно отправить подарок другому человеку?",
          "a": [
            "Да, укажите получателя и город — доставим ему."
          ]
        },
        "en": {
          "q": "Can I send a gift to someone else?",
          "a": [
            "Yes, tell us the recipient and city, and we will deliver to them."
          ]
        }
      }
    ]
  },
  {
    "id": "details",
    "ru": {
      "title": "Сроки, доставка и возвраты"
    },
    "en": {
      "title": "Timing, delivery, and returns"
    },
    "items": [
      {
        "ru": {
          "q": "Когда приедет заказ?",
          "a": [
            "Обычно несколько недель от выкупа до получения — точный срок подскажем по вашему заказу."
          ]
        },
        "en": {
          "q": "When will my order arrive?",
          "a": [
            "Usually a few weeks from purchase to delivery; we will tell you the exact timing for your order."
          ]
        }
      },
      {
        "ru": {
          "q": "Успеете к празднику или дню рождения?",
          "a": [
            "Напишите дату — проверим ближайший рейс и честно скажем, успеваем ли."
          ]
        },
        "en": {
          "q": "Will it arrive in time for a holiday or birthday?",
          "a": [
            "Tell us the date, and we will check the next flight and tell you honestly whether we can make it."
          ]
        }
      },
      {
        "ru": {
          "q": "Доставляете в мой город?",
          "a": [
            "Да, по всей России — через СДЭК или Авито Доставку."
          ]
        },
        "en": {
          "q": "Do you deliver to my city?",
          "a": [
            "Yes, all over Russia, via CDEK or Avito Delivery."
          ]
        }
      },
      {
        "ru": {
          "q": "Где мой заказ?",
          "a": [
            "Введите код заявки на странице статуса — или спросите Руслана в чате, он проверит и напишет."
          ]
        },
        "en": {
          "q": "Where is my order?",
          "a": [
            "Enter your request code on the status page, or ask Ruslan in chat and he will check."
          ]
        }
      },
      {
        "ru": {
          "q": "Можно отменить заказ?",
          "a": [
            "Да, пока товар ждёт выкупа в США, — напишите нам."
          ]
        },
        "en": {
          "q": "Can I cancel my order?",
          "a": [
            "Yes, while the item is waiting to be bought in the US; just message us."
          ]
        }
      },
      {
        "ru": {
          "q": "Как вернуть товар?",
          "a": [
            "Если сообщите до отправки из США, постараемся вернуть в магазин. Поэтому мы заранее помогаем с выбором оттенка и объёма."
          ],
          "manager": true
        },
        "en": {
          "q": "How do returns work?",
          "a": [
            "If you tell us before it leaves the US, we will try to return it to the store. That is why we help you choose the shade and size in advance."
          ],
          "manager": true
        }
      },
      {
        "ru": {
          "q": "Если с товаром что-то случилось в пути?",
          "a": [
            "Пришлите фото — разберёмся вместе и предложим решение."
          ]
        },
        "en": {
          "q": "What if something happens to the item on the way?",
          "a": [
            "Send us a photo, and we will sort it out together and suggest a solution."
          ]
        }
      },
      {
        "ru": {
          "q": "Что будет, если товар закончится в магазине?",
          "a": [
            "Вернём деньги или предложим замену — как вам удобнее."
          ]
        },
        "en": {
          "q": "What if the item sells out at the store?",
          "a": [
            "We refund you or suggest a replacement, whichever suits you."
          ]
        }
      },
      {
        "ru": {
          "q": "Какие документы есть на товар?",
          "a": [],
          "manager": true
        },
        "en": {
          "q": "What documents come with the item?",
          "a": [],
          "manager": true
        }
      }
    ]
  },
  {
    "id": "data",
    "ru": {
      "title": "Заявка, связь и данные"
    },
    "en": {
      "title": "Requests, contact, and data"
    },
    "items": [
      {
        "ru": {
          "q": "Как с вами связаться?",
          "a": [
            "Пишите Руслану в чат на сайте, в Telegram или оставьте заявку с WhatsApp*, MAX или телефоном — ответим там, где вам удобно."
          ],
          "fn": "* WhatsApp — сервис компании Meta Platforms Inc.; см. п. 9.3"
        },
        "en": {
          "q": "How can I reach you?",
          "a": [
            "Message Ruslan in the site chat or on Telegram, or send a request with WhatsApp*, MAX or a phone number, and we reply wherever suits you."
          ],
          "fn": "* WhatsApp is a service of Meta Platforms Inc.; see section 9.3"
        }
      },
      {
        "ru": {
          "q": "Руслан — бот или живой человек?",
          "a": [
            "Руслан — ИИ-помощник RUUSA*. Если вопрос сложный, он подключит менеджера."
          ],
          "fn": "* см. п. 10.12"
        },
        "en": {
          "q": "Is Ruslan a bot or a real person?",
          "a": [
            "Ruslan is RUUSA’s AI assistant*. If a question is complex, he brings in a manager."
          ],
          "fn": "* see section 10.12"
        }
      },
      {
        "ru": {
          "q": "Какие данные нужны для заявки?",
          "a": [
            "Только один способ связи — Telegram, WhatsApp*, MAX или телефон — и, по желанию, имя. Отправляя заявку, вы даёте согласие на обработку персональных данных."
          ],
          "fn": "* WhatsApp — сервис компании Meta Platforms Inc.; см. п. 9.3",
          "consent": true
        },
        "en": {
          "q": "What details do you need for a request?",
          "a": [
            "Just one way to reach you — Telegram, WhatsApp*, MAX or phone — and, optionally, your name. By sending a request, you consent to the processing of your personal data."
          ],
          "fn": "* WhatsApp is a service of Meta Platforms Inc.; see section 9.3",
          "consent": true
        }
      },
      {
        "ru": {
          "q": "Что будет после отправки заявки?",
          "a": [
            "Вы получите код заявки. Менеджер свяжется с вами, а в чате с Русланом или в Telegram-боте RUUSA заявку удобно продолжить по этому коду."
          ]
        },
        "en": {
          "q": "What happens after I send a request?",
          "a": [
            "You will get a request code. A manager will contact you, and you can continue the request by this code in the chat with Ruslan or in the RUUSA Telegram bot."
          ]
        }
      }
    ]
  }
];

// Главное для косметики и парфюмерии на legal.html: ключ — пункт реестра data/legal-clauses.json.
export const LEGAL_NOTES = {
  '7.3': {
    ru: { h: 'Документы на косметику', p: 'Каждую косметическую и парфюмерную позицию передаём с документами, которые нужны для её категории. Все подробности уточняйте у менеджера.' },
    en: { h: 'Documents for cosmetics', p: 'Every cosmetics and fragrance item comes with the documents its category needs. Your manager will share all the details.' },
  },
  '4.3': {
    ru: { h: 'Перевозка ароматов', p: 'Парфюмерию и аэрозоли везём по авиационным правилам; менеджер подберёт удобный формат флакона.' },
    en: { h: 'Shipping fragrance', p: 'Fragrances and aerosols travel under aviation rules; your manager will suggest a convenient bottle size.' },
  },
  '7.11': {
    ref: '7.11, 7.12',
    ru: { h: 'Бренды и изображения', p: 'Названия брендов указаны для описания товара; иллюстрации на сайте — авторские.' },
    en: { h: 'Brands and images', p: 'Brand names describe the products; illustrations on the site are original artwork.' },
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
