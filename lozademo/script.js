(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Шапка получает фон, когда страницу прокрутили
  var top = document.getElementById('top');
  function onScroll() { top.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Блоки появляются по очереди, когда попадают в экран
  var items = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.slice.call(el.parentNode.children);
        el.style.transitionDelay = siblings.indexOf(el) * 120 + 'ms';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { threshold: 0.2 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Лоза: после роста слегка покачивается, по клику вырастает заново
  var vine = document.getElementById('vine');
  if (vine && !reduce) {
    var swayTimer = setTimeout(function () { vine.classList.add('sway'); }, 5500);
    vine.addEventListener('click', function () {
      clearTimeout(swayTimer);
      vine.classList.remove('grow', 'sway');
      void vine.getBoundingClientRect(); // перезапуск анимации
      vine.classList.add('grow');
      swayTimer = setTimeout(function () { vine.classList.add('sway'); }, 5500);
    });
  }
})();

// Корзина: хранится в браузере, заказ уходит текстом в Telegram
(function () {
  'use strict';
  var PHONE_TG = 'https://t.me/+79180028232';
  var KEY = 'loza_cart';
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { cart = {}; }

  var btn = document.getElementById('cartBtn');
  var countEl = document.getElementById('cartCount');
  if (!btn) return;

  function money(n) { return n.toLocaleString('ru-RU') + ' ₽'; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function totals() {
    var q = 0, s = 0;
    Object.keys(cart).forEach(function (k) { q += cart[k].qty; s += cart[k].qty * cart[k].price; });
    return { qty: q, sum: s };
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // Панель корзины
  var scrim = el('div', 'scrim');
  var drawer = el('aside', 'drawer');
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-label', 'Корзина');
  var head = el('header');
  head.appendChild(el('h2', null, 'Корзина'));
  var close = el('button', 'close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Закрыть корзину');
  head.appendChild(close);
  var list = el('ul', 'items');
  var empty = el('p', 'empty', 'Пока пусто. Добавьте букет из каталога.');
  var foot = el('div', 'foot');
  var total = el('div', 'total');
  var totalLabel = el('span', null, 'Итого');
  var totalSum = el('span');
  total.appendChild(totalLabel); total.appendChild(totalSum);
  var comment = el('textarea');
  comment.placeholder = 'Адрес, дата и время доставки, пожелания';
  comment.setAttribute('aria-label', 'Комментарий к заказу');
  var send = el('button', 'btn send', 'Отправить заказ в Telegram');
  send.type = 'button';
  var note = el('p', 'note', 'Оплаты на сайте нет. Флорист подтвердит состав, цену и время в чате.');
  foot.appendChild(total); foot.appendChild(comment); foot.appendChild(send); foot.appendChild(note);
  drawer.appendChild(head); drawer.appendChild(list); drawer.appendChild(empty); drawer.appendChild(foot);
  document.body.appendChild(scrim); document.body.appendChild(drawer);

  function render() {
    var t = totals();
    countEl.textContent = t.qty;
    totalSum.textContent = money(t.sum);
    while (list.firstChild) list.removeChild(list.firstChild);
    var names = Object.keys(cart);
    empty.style.display = names.length ? 'none' : 'block';
    foot.style.display = names.length ? 'grid' : 'none';
    names.forEach(function (name) {
      var it = cart[name];
      var li = el('li');
      li.appendChild(el('span', 'nm', name));
      li.appendChild(el('span', 'sum', money(it.price * it.qty)));
      var q = el('div', 'qty');
      var minus = el('button', null, '−'); minus.type = 'button'; minus.setAttribute('aria-label', 'Меньше: ' + name);
      var plus = el('button', null, '+'); plus.type = 'button'; plus.setAttribute('aria-label', 'Больше: ' + name);
      minus.addEventListener('click', function () { change(name, -1); });
      plus.addEventListener('click', function () { change(name, 1); });
      q.appendChild(minus); q.appendChild(el('span', null, String(it.qty))); q.appendChild(plus);
      li.appendChild(q);
      list.appendChild(li);
    });
  }
  function change(name, d) {
    if (!cart[name]) return;
    cart[name].qty += d;
    if (cart[name].qty <= 0) delete cart[name];
    save(); render();
  }
  function open() { scrim.classList.add('open'); drawer.classList.add('open'); close.focus(); }
  function shut() { scrim.classList.remove('open'); drawer.classList.remove('open'); btn.focus(); }

  btn.addEventListener('click', open);
  close.addEventListener('click', shut);
  scrim.addEventListener('click', shut);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.add') : null;
    if (!b) return;
    var name = b.getAttribute('data-name');
    var price = parseInt(b.getAttribute('data-price'), 10);
    if (!cart[name]) cart[name] = { price: price, qty: 0 };
    cart[name].qty += 1;
    save(); render();
    btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
    b.classList.add('done'); b.textContent = 'Добавлено';
    setTimeout(function () { b.classList.remove('done'); b.textContent = 'В корзину'; }, 1300);
  });

  send.addEventListener('click', function () {
    var lines = ['Здравствуйте! Хочу заказать:'];
    Object.keys(cart).forEach(function (n) {
      lines.push('• ' + n + ' × ' + cart[n].qty + ' = ' + money(cart[n].price * cart[n].qty));
    });
    lines.push('Итого: ' + money(totals().sum));
    if (comment.value.trim()) lines.push('Комментарий: ' + comment.value.trim());
    var text = lines.join('\n');
    window.open(PHONE_TG, '_blank', 'noopener');
    var done = function () { note.textContent = 'Текст заказа скопирован. Вставьте его в чат Telegram и отправьте.'; };
    var fail = function () { note.textContent = 'Не удалось скопировать. Выделите текст вручную: ' + text; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fail);
    } else { fail(); }
  });

  render();
})();
