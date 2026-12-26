/* One app shown as two brands or as the visitor's own: the hero's phone, the screens and the order widget. */
(() => {
  const demo = document.querySelector('[data-demo]');
  if (!demo) return;
  const $ = (name) => demo.querySelector(`[data-${name}]`);

  const badgerDishes = [
    ['b-pie', 'Яблочный пирог с корицей', '650 ₽'],
    ['b-syrniki', 'Сырники со сметаной', '420 ₽'],
    ['b-borscht', 'Борщ с говядиной', '450 ₽'],
    ['b-medovik', 'Медовик', '360 ₽'],
  ];
  const brands = {
    hingal: {
      name: 'Хингал Чам', color: '#EB5F1D', bg: '#F6F2EA',
      cats: ['Блюда', 'Соусы', 'Напитки'], stories: ['coins', 'green'],
      dishes: [
        ['h-1', 'Хингал', '170 ₽'],
        ['h-2', 'ЧIепалг', '170 ₽'],
        ['h-3', 'Хингал с мёдом и орехом', '200 ₽'],
        ['h-4', 'ЧIепалг с луком', '170 ₽'],
      ],
    },
    badger: {
      name: 'Сытый барсук', color: '#2F5D50', bg: '#EFF1EA',
      cats: ['Пироги', 'Завтраки', 'Супы', 'Десерты'], stories: ['points', 'autumn'], dishes: badgerDishes,
    },
    own: {
      name: '', color: '#7A3FF2', bg: '#F4F3F1',
      cats: ['Пироги', 'Завтраки', 'Супы', 'Десерты'], stories: ['points', 'autumn'], dishes: badgerDishes,
    },
  };

  const own = $('own');
  const nameInput = $('own-name');
  const swatches = demo.querySelectorAll('[data-color]');
  let current = 'hingal';

  // White text, or black where the colour is too light for it.
  const textOn = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? '#1C1B19' : '#FFFFFF';
  };

  const dish = (img) => `<img src="/restaurants/img/${img}.webp" alt="" width="360" height="360">`;
  const catsHtml = (brand) => brand.cats.map((cat) => `<span>${cat}</span>`).join('');
  const storiesHtml = (brand) => brand.stories.map((s) => `<span><img src="/restaurants/img/story-${s}.webp" alt=""></span>`).join('');
  const dishesHtml = (brand) => brand.dishes
    .map(([img, title, price], i) => `<li style="--i:${i}">${dish(img)}<b>${title}</b><span>${price}</span></li>`)
    .join('');

  // The screens of the section below, for the brands that have no screenshots of their own.
  const row = (img, title, note, price) => `<div class="m-row">${dish(img)}<span><b>${title}</b><small>${note}</small></span><b>${price}</b></div>`;
  const line = (label, value) => `<p class="m-line"><span>${label}</span><span>${value}</span></p>`;
  const screens = {
    menu: (brand) => `
      <div class="r-top"><span class="r-mark" data-mark></span><span><b data-name></b><small>Доставка · до 23:00</small></span></div>
      <div class="r-stories">${storiesHtml(brand)}</div><div class="r-cats">${catsHtml(brand)}</div>
      <ul class="r-dishes">${dishesHtml(brand)}</ul>`,
    'dish-hingal-oil': () => `
      <h4 class="m-title">Сырники со сметаной</h4>
      <div class="m-facts"><span><b>221</b>ккал</span><span><b>14 г</b>белки</span><span><b>10 г</b>жиры</span><span><b>19 г</b>углеводы</span></div>
      <div class="m-dish">${dish('b-syrniki')}</div>
      <p class="m-label">Соус</p>
      <div class="m-options"><span class="is-on">Сметана</span><span>Сгущёнка</span><span>Без соуса</span></div>
      <p class="m-label">Порция</p>
      <div class="m-options"><span class="is-on">4 шт.</span><span>6 шт.</span></div>
      <div class="m-button">+ 420 ₽</div>`,
    delivery: () => `
      <svg class="m-map" viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice"><g fill="#E2E1DD"><path d="M12 40h48v34H12zM80 28h34v46H80zM136 36h52v30h-52zM10 104h30v52H10zM62 100h54v26H62zM62 138h24v30H62zM138 96h22v60h-22zM170 96h26v34h-26zM14 190h44v38H14zM80 192h36v26H80zM138 184h50v40h-50z"/></g><g fill="none" stroke="#FFF" stroke-width="9"><path d="M-5 88 205 78M-5 178 205 168M50-5 54 305M126-5 130 305"/></g></svg>
      <div class="m-switch"><span class="is-on">Доставка</span><span>Самовывоз</span></div>
      <i class="m-pin"></i>
      <div class="m-sheet"><div class="m-field">ул. Рубинштейна, 12</div><div class="m-fields"><span>Подъезд</span><span>Этаж</span><span>Кв.</span></div><div class="m-button">Доставить за 200 ₽</div></div>`,
    'cart-points': () => `
      <h4 class="m-title">Корзина</h4>
      <div class="m-card">${row('b-pie', 'Яблочный пирог', '700 г', '650 ₽')}${row('b-syrniki', 'Сырники', '230 г', '420 ₽')}</div>
      <div class="m-card m-line"><span>Списать баллы</span><i class="m-toggle"></i></div>
      <p class="m-label">Добавьте к заказу</p>
      <ul class="r-dishes m-more"><li>${dish('b-medovik')}<b>Медовик</b><span>360 ₽</span></li><li>${dish('b-borscht')}<b>Борщ</b><span>450 ₽</span></li></ul>
      <div class="m-sheet">${line('Доставка', '200 ₽')}${line('Баллы', '−214 ₽')}<div class="m-button">Оплатить 1 056 ₽</div></div>`,
    order: () => `
      <h4 class="m-title">Заказ K7</h4>
      <div class="m-card"><h5>Заказ в пути</h5><p class="m-accent">Привезём к 19:40</p><div class="m-steps"><i></i><i></i><i></i><i class="is-now"></i><i class="is-next"></i></div>${line('Курьер уже едет к вам', '')}</div>
      <div class="m-card"><b>ул. Рубинштейна, 12</b><small>подъезд 2, этаж 4, кв. 31</small></div>
      <p class="m-label">Состав заказа</p>
      <div class="m-card">${row('b-pie', 'Яблочный пирог', '700 г', '650 ₽')}${row('b-syrniki', 'Сырники', '230 г', '420 ₽')}${line('Доставка', '200 ₽')}${line('Баллы', '−214 ₽')}<p class="m-line m-total"><span>Итого</span><span>1 056 ₽</span></p></div>`,
    points: () => `
      <h4 class="m-title">Бонусы</h4>
      <div class="m-points"><small>На счёте</small><strong>310</strong><span>1 балл = 1 ₽</span></div>
      <div class="m-facts"><span><b>5%</b>кешбэк</span><span><b>до 20%</b>оплата баллами</span><span><b>90 дней</b>живут баллы</span></div>
      <p class="m-label">Как это работает</p>
      <div class="m-card"><b>Копите</b><small>С каждого заказа часть суммы возвращается баллами</small></div>
      <div class="m-card"><b>Тратьте</b><small>Оплачивайте баллами часть следующего заказа</small></div>`,
  };
  const status = demo.querySelector('.hs-status').outerHTML;

  function paint() {
    const brand = brands[current];
    document.querySelectorAll('[data-branded]').forEach((el) => {
      el.style.setProperty('--b', brand.color);
      el.style.setProperty('--on-b', textOn(brand.color));
      el.style.setProperty('--b-bg', brand.bg);
    });
    const name = brand.name.trim() || 'Ваш ресторан';
    document.querySelectorAll('[data-name]').forEach((el) => { el.textContent = name; });
    document.querySelectorAll('[data-mark]').forEach((mark) => {
      if (current === 'hingal') mark.innerHTML = '<img src="/assets/img/icons/hingalcham.webp" alt="">';
      else if (current === 'badger') mark.innerHTML = '<i></i>';
      else mark.textContent = [...name][0].toUpperCase();
    });
  }

  function show(id) {
    current = id;
    const brand = brands[id];
    own.hidden = id !== 'own';
    $('cats').innerHTML = catsHtml(brand);
    $('stories').innerHTML = storiesHtml(brand);
    $('dishes').innerHTML = dishesHtml(brand);
    document.querySelectorAll('[data-screen]').forEach((screen) => {
      const drawn = id !== 'hingal';
      screen.hidden = !drawn;
      screen.previousElementSibling.hidden = drawn;
      if (drawn) screen.innerHTML = status + screens[screen.dataset.screen](brand);
    });
    paint();
  }

  demo.querySelectorAll('input[name="brand"]').forEach((input) => {
    input.addEventListener('change', () => {
      show(input.value);
      window.glTrack?.('brand_demo', { brand: input.value });
    });
  });
  nameInput.addEventListener('input', () => {
    brands.own.name = nameInput.value;
    paint();
  });
  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      brands.own.color = swatch.dataset.color;
      swatches.forEach((s) => s.setAttribute('aria-pressed', String(s === swatch)));
      paint();
    });
  });

  // A browser may bring back the choice made before a reload.
  brands.own.name = nameInput.value;
  show(demo.querySelector('input[name="brand"]:checked')?.value || 'hingal');
})();
