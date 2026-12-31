/* The platform constructor: what is switched on shows in the staff panel and goes into the message. */
(() => {
  const plural = (n) => {
    const form = new Intl.PluralRules('ru').select(n);
    return { one: 'часть', few: 'части' }[form] || 'частей';
  };

  document.querySelectorAll('[data-builder]').forEach((root) => {
    const parts = [...root.querySelectorAll('input[name="part"]')];
    const count = root.querySelector('[data-count]');
    const link = root.querySelector('[data-builder-link]');
    const chat = link.href;
    const group = root.querySelector('[data-need-one]');
    const channels = [...group.querySelectorAll('input')];

    function paint() {
      const on = parts.filter((part) => part.checked);
      parts.forEach((part) => {
        root.querySelector(`[data-row="${part.value}"]`).hidden = !part.checked;
      });
      const open = channels.filter((part) => part.checked);
      channels.forEach((part) => {
        part.toggleAttribute('data-last', open.length === 1 && part.checked);
        if (part.hasAttribute('data-last')) part.setAttribute('aria-disabled', 'true');
        else part.removeAttribute('aria-disabled');
      });
      count.textContent = `Основа и ${on.length} ${plural(on.length)}`;
      const list = ['Основа', ...on.map((part) => part.dataset.name)].join(', ');
      link.href = `${chat}?text=${encodeURIComponent(`Здравствуйте! Хочу обсудить платформу. Мой набор: ${list}.`)}`;
    }

    // Orders have to come from somewhere: the last channel stays on.
    group.addEventListener('click', (event) => {
      if (!event.target.matches('[data-last]')) return;
      event.preventDefault();
      group.classList.remove('is-refused');
      void group.offsetWidth;
      group.classList.add('is-refused');
    });

    root.addEventListener('change', (event) => {
      group.classList.remove('is-refused');
      paint();
      window.glTrack?.('builder_toggle', { part: event.target.value, on: String(event.target.checked) });
    });
    paint();
  });
})();
