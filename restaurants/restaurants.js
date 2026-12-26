/* The phone in the hero: one app, shown as two brands or as the visitor's own. */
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

  function paint() {
    const brand = brands[current];
    [demo, demo.querySelector('.phone-screen')].forEach((el) => {
      el.style.setProperty('--b', brand.color);
      el.style.setProperty('--on-b', textOn(brand.color));
      el.style.setProperty('--b-bg', brand.bg);
    });
    const name = brand.name.trim() || 'Ваш ресторан';
    $('name').textContent = name;
    const mark = $('mark');
    if (current === 'hingal') {
      mark.innerHTML = '<img src="/assets/img/icons/hingalcham.webp" alt="">';
    } else if (current === 'badger') {
      mark.innerHTML = '<i></i>';
    } else {
      mark.textContent = [...name][0].toUpperCase();
    }
  }

  function show(id) {
    current = id;
    const brand = brands[id];
    paint();
    own.hidden = id !== 'own';
    $('cats').innerHTML = brand.cats.map((cat) => `<span>${cat}</span>`).join('');
    $('stories').innerHTML = brand.stories.map((s) => `<span><img src="/restaurants/img/story-${s}.webp" alt=""></span>`).join('');
    $('dishes').innerHTML = brand.dishes
      .map(([img, title, price], i) => `<li style="--i:${i}"><img src="/restaurants/img/${img}.webp" alt="" width="360" height="360"><b>${title}</b><span>${price}</span></li>`)
      .join('');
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
