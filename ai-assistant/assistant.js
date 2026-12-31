/* A scripted chat the visitor can hold with the bot, and the same chat as the business's team sees it. */
(() => {
  const demo = document.querySelector('[data-demo]');
  if (!demo) return;
  const $ = (name) => document.querySelector(`[data-${name}]`);

  // The customer writes first, so the first step has only their messages.
  // A step: what the bot says, what the visitor can answer, and what the team's card learns from it.
  // An answer is [text, next step, facts, cart or file to send instead of the text].
  // A step may start at a later time (at), teach the team's card (know) and lead on by itself (then).
  // Facts that start with _ are for the bot's own lines and stay out of the card. {name} and {fact} are filled in when shown.
  const human = (role, name) => ({
    say: ['Зову человека. Переписку пересказывать не нужно, она у него перед глазами.'],
    person: [`${name}, ${role}`, 'Здравствуйте! Прочитал ваш диалог, сейчас помогу.'],
    options: [['Вернуться к ассистенту', 'back']],
  });
  // The cart a customer sends from the WhatsApp catalog.
  const sentCart = {
    count: '5 товаров', sum: '1 860 ₽',
    items: [['b-medovik', 'Медовик', '4 × 360 ₽'], ['b-syrniki', 'Сырники', '1 × 420 ₽']],
  };
  const rubles = (sum) => `${sum.toLocaleString('ru-RU')} ₽`;
  const sumOf = (known) => Number(known.Сумма.replace(/\D/g, ''));
  const withDelivery = (known) => ({ Доставка: '200 ₽', 'К оплате': rubles(sumOf(known) + 200), _way: 'Курьер выехал, скоро будет у вас.', _state: 'в пути' });
  const pickup = (known) => ({ Доставка: 'самовывоз', 'К оплате': rubles(sumOf(known)), _way: 'Заказ готов, можно забирать. Мы на Садовой, 12.', _state: 'готов' });
  const brands = {
    desserts: {
      name: 'Ложка мёда', color: '#A8324A', bg: '#FAF1EE', topic: 'Заказ', channel: 'WhatsApp', opening: 0,
      steps: {
        start: { say: [], options: [['Отправить корзину', 'cart', { Корзина: 'медовик × 4, сырники × 1', Сумма: '1 860 ₽' }, { cart: sentCart }], ['Есть десерты без орехов?', 'nuts'], ['Где мой заказ?', 'order', { Заказ: '№ 2148' }]] },
        cart: { say: [['Сырники есть только в меню завтраков, до 13:00. Заменить на яблочный пирог за 650 ₽?', 'b-pie']], options: [['Заменить на пирог', 'edited', { Корзина: 'медовик × 4, яблочный пирог × 1', Сумма: '2 090 ₽' }], ['Привезите всё завтра утром', 'morning'], ['Убрать сырники', 'edited', { Корзина: 'медовик × 4', Сумма: '1 440 ₽' }]] },
        morning: { say: ['Хорошо, сырники оставил. Итого {Сумма}. Доставить или заберёте сами?'], options: [['Доставить за 200 ₽', 'breakfast', withDelivery], ['Заберу сам', 'breakfast', pickup]] },
        breakfast: { say: ['К какому времени?'], options: [['Завтра к 9:00', 'pay', { Время: 'завтра к 9:00', _ready: 'Завтра, 8:35', _after: 'Завтра, 9:30' }], ['Завтра к 11:00', 'pay', { Время: 'завтра к 11:00', _ready: 'Завтра, 10:35', _after: 'Завтра, 11:30' }]] },
        edited: { say: ['Готово, итого {Сумма}. Доставить или заберёте сами?'], options: [['Доставить за 200 ₽', 'when', withDelivery], ['Заберу сам', 'when', pickup]] },
        when: { say: ['К какому времени?'], options: [['Сегодня к 18:30', 'pay', { Время: 'сегодня к 18:30', _ready: 'Сегодня, 18:05', _after: 'Сегодня, 19:00' }], ['Завтра к 12:00', 'pay', { Время: 'завтра к 12:00', _ready: 'Завтра, 11:35', _after: 'Завтра, 12:30' }]] },
        pay: { say: [['Приготовим {Время}. Оплатить можно картой или по СБП.', '', 'link']], know: { Статус: 'ждёт оплаты' }, options: [['Перейти к оплате', 'sheet'], ['Позвать менеджера', 'human']] },
        receipt: { say: [], know: { Статус: 'ждём чек' }, options: [['Отправить чек', 'paid', {}, { file: 'Чек об оплате.pdf' }], ['Позвать менеджера', 'human']] },
        paid: { busy: 'Читаю чек', say: [['Прочитал чек и сверил с поступлением, всё сходится. Заказ принят, напишу, когда будет готов.', '', 'check']], know: { Статус: 'оплачен' }, then: 'way', options: [] },
        way: { at: '{_ready}', say: ['{_way}'], know: (known) => ({ Статус: known._state }), then: 'rate', options: [] },
        rate: { at: '{_after}', say: ['Всё получили? Оцените заказ, пожалуйста.'], know: { Статус: 'получен' }, options: [['Всё отлично', 'thanks', { Оценка: 'отлично' }], ['Есть замечание', 'human', { Оценка: 'есть замечание' }]] },
        thanks: { say: ['Спасибо! Передам кондитеру. Ждём вас снова.'], options: [['Начать сначала', 'restart']] },
        nuts: { say: [['Да, например медовик за 360 ₽. Орехов в составе нет, но кухня общая, поэтому следы возможны.', 'b-medovik']], options: [['Взять медовик', 'edited', { Корзина: 'медовик × 1', Сумма: '360 ₽' }], ['Позвать кондитера', 'human']] },
        order: { say: ['Заказ № 2148 у курьера, привезёт сегодня к 18:30.'], options: [['Позвать менеджера', 'human'], ['Начать сначала', 'restart']] },
        human: human('менеджер', 'Артём'),
      },
    },
    own: {
      name: '', color: '#7A3FF2', bg: '#F4F3F1', topic: 'Заявка', channel: 'Чат на сайте', opening: 1,
      steps: {
        start: { say: [], options: [['Хочу оставить заявку', 'when'], ['Вы работаете в выходные?', 'hours'], ['Позвать человека', 'human']] },
        when: { say: ['Когда вам удобно поговорить?'], options: [['Сегодня после 17:00', 'done', { Звонок: 'сегодня после 17:00' }], ['Завтра утром', 'done', { Звонок: 'завтра утром' }]] },
        done: { say: ['Записал. Менеджер позвонит {Звонок}.'], options: [['Выбрать другое время', 'when'], ['Начать сначала', 'restart']] },
        hours: { say: ['В субботу «{name}» работает с 10:00 до 18:00. В воскресенье отвечаю только я.'], options: [['Оставить заявку', 'when'], ['Позвать человека', 'human']] },
        human: human('менеджер', 'Артём'),
      },
    },
  };

  const log = $('log');
  const copy = $('copy');
  const options = $('options');
  const sheet = $('sheet');
  const payButton = $('pay');
  const clock = demo.querySelector('.hs-time');
  const startTime = clock.textContent;
  const nameInput = $('own-name');
  const swatches = demo.querySelectorAll('[data-color]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 'desserts';
  let step = 'start';
  let before = 'start'; // where to return to when a person hands the chat back
  let greeted = false;
  let said = ''; // the last step the bot has spoken
  let personSpoke = false;
  let facts = {};
  let last = '';
  let timer = 0;
  let payTimer = 0;

  // White text, or black where the colour is too light for it.
  const textOn = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? '#1C1B19' : '#FFFFFF';
  };
  const brandName = () => brands[current].name.trim() || 'Ваш бренд';
  const el = (tag, className = '', text = '') => Object.assign(document.createElement(tag), { className, textContent: text });

  const photo = (name) => Object.assign(new Image(360, 360), { src: `/restaurants/img/${name}.webp`, alt: '' });

  function cartBubble({ count, sum, items }) {
    const cart = el('details', 'c-cart');
    const head = el('summary');
    const about = el('span');
    about.append(el('b', '', `Корзина, ${count}`), el('small', '', sum));
    head.append(photo(items[0][0]), about, el('em', '', 'Посмотреть корзину'));
    const list = el('ul');
    items.forEach(([img, title, price]) => {
      const item = el('li');
      item.append(photo(img), el('span', '', title), el('small', '', price));
      list.append(item);
    });
    cart.append(head, list);
    return cart;
  }

  function fileBubble(name) {
    const file = el('span', 'c-file');
    file.append(el('i', '', 'PDF'), el('b', '', name), el('small', '', '1 страница'));
    return file;
  }

  // What the bot has read in the receipt.
  function checkList() {
    const list = el('ul', 'c-check');
    [['Сумма', facts['К оплате']], ['Заказ', '№ 2149'], ['Способ', facts.Оплата]].forEach(([key, value]) => {
      const item = el('li');
      item.append(el('small', '', key), el('b', '', value));
      list.append(item);
    });
    return list;
  }

  // The payment link: a button in the chat, a plain card in the team's copy.
  function linkBubble(live) {
    const link = el(live ? 'button' : 'div', 'c-link');
    if (live) {
      link.type = 'button';
      link.addEventListener('click', (event) => openSheet(event.detail === 0));
    }
    link.append(el('small', '', 'Заказ № 2149'), el('b', '', facts['К оплате']), el('em', '', live ? 'Оплатить' : 'Ждёт оплаты'));
    return link;
  }

  // Facts are fixed when said; the name keeps following the field.
  const fill = (raw) => raw.replace(/\{(?!name)([^}]+)\}/g, (_, key) => facts[key] ?? '');

  // Time passes: a date line in the chat, and the phone's clock with it.
  function skipTo(date) {
    [log, copy].forEach((box) => box.append(el('p', 'c-date', date)));
    clock.textContent = date.split(', ')[1];
  }

  function add(raw, author, { cart, img, extra, file } = {}) {
    const text = fill(raw);
    last = cart ? `Корзина, ${cart.count}, ${cart.sum}` : file || text;
    [log, copy].forEach((box) => {
      const message = el('div', author === 'me' ? 'c-msg c-msg--me' : 'c-msg');
      if (author !== 'me' && (author || box === copy)) message.append(el('b', '', author || 'ИИ-ассистент'));
      if (img) message.append(photo(img));
      if (extra === 'check') message.append(checkList());
      if (cart) message.append(cartBubble(cart));
      else if (file) message.append(fileBubble(file));
      else {
        const body = el('span');
        body.dataset.raw = text;
        message.append(body);
      }
      if (extra === 'link') message.append(linkBubble(box === log));
      box.append(message);
    });
    paintNames();
    toEnd();
  }

  function toEnd() {
    [log, copy].forEach((box) => { box.scrollTop = box.scrollHeight; });
  }

  function paintNames() {
    const name = brandName();
    document.querySelectorAll('[data-raw]').forEach((node) => { node.textContent = node.dataset.raw.replace('{name}', name); });
    document.querySelectorAll('[data-name]').forEach((node) => { node.textContent = name; });
    document.querySelectorAll('[data-mark]').forEach((node) => { node.textContent = [...name][0].toUpperCase(); });
    $('last').textContent = last.replace('{name}', name);
  }

  function paintCard() {
    const withPerson = step === 'human';
    const role = `${brands[current].channel} · ${withPerson ? 'человек' : 'ИИ-ассистент'}`;
    $('status').textContent = role;
    $('role').textContent = role;
    $('take').textContent = withPerson ? 'Вернуть ассистенту' : 'Забрать диалог';
    const known = Object.entries(facts).filter(([key]) => !key.startsWith('_') && !(key === 'Сумма' && facts['К оплате']));
    const rows = [['Тема', brands[current].topic], ...known];
    $('facts').replaceChildren(...rows.map(([key, value]) => {
      const row = el('div', '');
      row.append(el('dt', '', key), el('dd', '', value));
      return row;
    }));
  }

  function learn(learned) {
    Object.assign(facts, typeof learned === 'function' ? learned(facts) : learned);
  }

  function showOptions(keepFocus) {
    options.replaceChildren(...brands[current].steps[step].options.map(([text, next, learned, attached]) => {
      const button = el('button', '', text);
      button.type = 'button';
      button.addEventListener('click', (event) => {
        const byKeyboard = event.detail === 0;
        window.glTrack?.('chat_demo', { brand: current, step: next });
        if (next === 'restart') return restart(byKeyboard);
        if (next === 'sheet') return openSheet(byKeyboard);
        learn(learned);
        add(text, 'me', attached);
        go(next, byKeyboard);
      });
      return button;
    }));
    if (keepFocus) (options.querySelector('button') || log).focus({ preventScroll: true });
    toEnd();
    const { then } = brands[current].steps[step];
    if (then) timer = setTimeout(() => go(then, keepFocus), 1900);
  }

  function go(next, keepFocus = false, wait = calm.matches ? 0 : 750) {
    clearTimeout(timer);
    log.querySelector('.c-typing')?.remove();
    closeSheet();
    const returning = next === 'back';
    if (returning) next = before;
    if (next === 'human' && step !== 'human') before = step;
    step = next;
    options.replaceChildren();
    paintCard();
    const { say, person, at, know, busy } = brands[current].steps[step];
    // The bot picks up where it stopped and does not repeat itself.
    if (!say.length || (returning && said === step)) {
      if (!returning) learn(know);
      paintCard();
      if (returning && personSpoke) add('Это снова ИИ-ассистент. Продолжим?');
      personSpoke = false;
      return showOptions(keepFocus);
    }
    const typing = el('p', 'c-msg c-typing');
    typing.setAttribute('aria-hidden', 'true');
    typing.append(...(busy ? [el('span', '', busy)] : []), el('i'), el('i'), el('i'));
    if (wait) log.append(typing);
    toEnd();
    const answer = () => {
      typing.remove();
      if (at) skipTo(fill(at));
      learn(know);
      paintCard();
      say.forEach((line) => {
        const [text, img, extra] = [line].flat();
        add(greeted ? text : `Здравствуйте! ${text}`, '', { img, extra });
        greeted = true;
      });
      if (person) add(person[1], person[0]);
      else said = step;
      personSpoke = Boolean(person);
      showOptions(keepFocus);
    };
    if (wait) timer = setTimeout(answer, busy ? 1700 : wait);
    else answer();
  }

  /* The payment page behind the link. Nothing is typed in and nothing is charged. */
  const paySteps = (state, label) => {
    sheet.dataset.state = state;
    payButton.disabled = state !== 'ready';
    payButton.textContent = label;
  };

  function openSheet(byKeyboard) {
    if (!sheet.hidden || log.querySelector('.c-link').disabled) return;
    $('amount').textContent = facts['К оплате'];
    paySteps('ready', `Оплатить ${facts['К оплате']}`);
    sheet.hidden = false;
    [log, options].forEach((box) => { box.inert = true; });
    if (byKeyboard) payButton.focus({ preventScroll: true });
  }

  function closeSheet() {
    clearTimeout(payTimer);
    sheet.hidden = true;
    [log, options].forEach((box) => { box.inert = false; });
  }

  payButton.addEventListener('click', (event) => {
    const byKeyboard = event.detail === 0;
    paySteps('busy', 'Проводим оплату…');
    payTimer = setTimeout(() => {
      paySteps('done', 'Оплачено');
      payTimer = setTimeout(() => {
        facts.Оплата = sheet.querySelector('input:checked').value;
        document.querySelectorAll('.c-link').forEach((link) => {
          link.disabled = true;
          link.classList.add('is-paid');
          link.querySelector('em').textContent = 'Оплачено';
        });
        window.glTrack?.('chat_demo', { brand: current, step: 'receipt' });
        go('receipt', byKeyboard);
      }, 900);
    }, 1000);
  });
  $('sheet-close').addEventListener('click', (event) => {
    closeSheet();
    if (event.detail === 0) options.querySelector('button')?.focus({ preventScroll: true });
  });
  sheet.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && sheet.dataset.state === 'ready') $('sheet-close').click();
  });

  function restart(keepFocus = false) {
    facts = {};
    greeted = false;
    said = '';
    personSpoke = false;
    clock.textContent = startTime;
    last = '';
    log.replaceChildren();
    copy.replaceChildren();
    paintNames();
    step = 'start';
    go('start', keepFocus);
  }

  // The page opens on a chat where the customer has written and the bot has answered.
  function open() {
    restart();
    const { opening, steps } = brands[current];
    const [text, next, learned, attached] = steps.start.options[opening];
    learn(learned);
    add(text, 'me', attached);
    go(next, false, 0);
  }

  function paintBrand() {
    const { color, bg } = brands[current];
    document.querySelectorAll('[data-branded]').forEach((node) => {
      node.style.setProperty('--b', color);
      node.style.setProperty('--on-b', textOn(color));
      node.style.setProperty('--b-bg', bg);
    });
    paintNames();
  }

  function show(id) {
    current = id;
    $('own').hidden = id !== 'own';
    paintBrand();
    open();
  }

  demo.querySelectorAll('input[name="brand"]').forEach((input) => {
    input.addEventListener('change', () => {
      show(input.value);
      window.glTrack?.('brand_demo', { brand: input.value });
    });
  });
  nameInput.addEventListener('input', () => {
    brands.own.name = nameInput.value;
    paintNames();
  });
  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      brands.own.color = swatch.dataset.color;
      swatches.forEach((s) => s.setAttribute('aria-pressed', String(s === swatch)));
      paintBrand();
    });
  });
  $('restart').addEventListener('click', () => restart());
  $('take').addEventListener('click', () => go(step === 'human' ? 'back' : 'human'));

  // A browser may bring back the choice made before a reload.
  brands.own.name = nameInput.value;
  show(demo.querySelector('input[name="brand"]:checked')?.value || 'desserts');
})();

/* Who answers and how: the same customer, answered in the chosen character. */
(() => {
  const form = document.querySelector('[data-persona]');
  if (!form) return;
  const chat = document.querySelector('[data-persona-chat]');
  const styleSwitch = form.querySelector('[data-style]');

  // f: the feminine verb form is needed; bot: it says that it is a bot.
  const scripts = {
    warm: ({ name, f, bot }) => [
      `Привет! ${bot ? `Я ${name}, ИИ-ассистент кондитерской.` : `Это ${name} из кондитерской.`} Поздравляю вашу дочку! Испечём ей свежий медовик на 1,2~кг, 2~400~₽. Сколько ей исполняется? Положу свечи.`,
      `Ох, как обидно, простите нас! ${bot ? `Я ИИ-ассистент и ${f ? 'сама' : 'сам'} такое не решу, поэтому уже ${f ? 'позвала' : 'позвал'} Марину.` : `Уже ${f ? 'позвала' : 'позвал'} Марину, старшую смены.`} Она всё исправит.`,
    ],
    helpful: ({ name, f, bot }) => [
      `Здравствуйте! ${bot ? `Я ${name}, ИИ-ассистент кондитерской.` : `Это ${name} из кондитерской.`} ${f ? 'Подобрала' : 'Подобрал'} медовик на 1,2~кг: хватит на восемь гостей, орехов в составе нет, 2~400~₽. Если гостей больше, найду торт крупнее. Сделать надпись?`,
      `Простите, так быть не должно. ${bot ? 'Я ИИ-ассистент, поэтому решение примет Марина, старшая смены.' : 'Решение примет Марина, старшая смены.'} ${f ? 'Передала' : 'Передал'} ей заказ и переписку, повторять ничего не нужно.`,
    ],
    serious: ({ name, f, bot }) => [
      `Здравствуйте. ${bot ? `${name}, ИИ-ассистент кондитерской.` : `${name}, кондитерская.`} Торт на завтра есть: медовик, 1,2~кг, 2~400~₽. Оформить заказ?`,
      `Приносим извинения. ${bot ? 'Я ИИ-ассистент, такие вопросы решает старшая смены.' : 'Такие вопросы решает старшая смены.'} ${f ? 'Передала' : 'Передал'} ваш заказ Марине, она ответит здесь.`,
    ],
    mirror: ({ name, f, bot, polite }) => (polite ? [
      `Добрый день. ${bot ? `Меня зовут ${name}, я ИИ-ассистент кондитерской.` : `Меня зовут ${name}, я из кондитерской.`} Да, торт на завтра заказать можно: медовик, 1,2~кг, 2~400~₽. Подскажите, пожалуйста, к какому времени его привезти?`,
      `Приношу извинения за эту ситуацию. ${bot ? `Я ИИ-ассистент, поэтому ${f ? 'передала' : 'передал'} ваше обращение` : `${f ? 'Передала' : 'Передал'} ваше обращение`} Марине, старшей смены. Она ответит вам здесь.`,
    ] : [
      `привет! ${bot ? `я ${name}, ИИ-ассистент кондитерской)` : `это ${name} из кондитерской)`} есть медовик на 1,2~кг, 2~400~₽. оформляем?`,
      `ой, простите(( ${bot ? `я ИИ-ассистент, такое решает человек. уже ${f ? 'позвала' : 'позвал'} Марину` : `уже ${f ? 'позвала' : 'позвал'} Марину, она старшая смены`}`,
    ]),
  };
  const customer = {
    casual: ['привет! есть торт на завтра? у дочки день рождения', 'торт приехал помятый(( крем на крышке'],
    polite: ['Добрый день. Подскажите, пожалуйста, можно ли заказать торт на завтра? У дочери день рождения.', 'К сожалению, торт приехал помятым, крем остался на крышке.'],
  };
  const chosen = (name) => form.querySelector(`input[name="${name}"]:checked`).value;

  function paint() {
    const f = chosen('who') === 'f';
    const tone = chosen('tone');
    const bot = chosen('says') === 'bot';
    const polite = tone === 'mirror' && chosen('style') === 'polite';
    const name = f ? 'Алина' : 'Адам';
    styleSwitch.hidden = tone !== 'mirror';
    const [hello, sorry] = scripts[tone]({ name, f, bot, polite });
    const [order, problem] = customer[polite ? 'polite' : 'casual'];
    const lines = [
      ['me', order], ['', hello, name],
      ['date', 'Через два дня'],
      ['me', problem], ['', sorry, name],
      ['date', 'К чату подключилась Марина'],
      ['', 'Здравствуйте! Я Марина, старшая смены. Испечём новый торт сегодня или вернём деньги, как вам удобнее?', 'Марина, человек'],
    ];
    document.querySelector('[data-persona-mark] use').setAttribute('href', f ? '#i-alina' : '#i-adam');
    document.querySelector('[data-persona-name]').textContent = name;
    document.querySelector('[data-persona-role]').textContent = bot ? 'ИИ-ассистент кондитерской' : 'Кондитерская';
    chat.replaceChildren(...lines.map(([kind, text, author], i) => {
      const line = document.createElement('p');
      line.className = kind === 'date' ? 'c-date' : `c-msg${kind === 'me' ? ' c-msg--me' : ''}`;
      line.style.animationDelay = `${i * 45}ms`;
      if (author) line.append(Object.assign(document.createElement('b'), { textContent: author }));
      line.append(text.replaceAll('~', '\u00a0'));
      return line;
    }));
  }

  form.addEventListener('change', (event) => {
    paint();
    window.glTrack?.('persona_demo', { [event.target.name]: event.target.value });
  });
  paint();
})();
