
(function () {
  'use strict';

  var PHONE = '79963313749';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function wa(text) {
    return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
  }


  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = wa(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener';
  });

 
  var form = document.getElementById('orderForm');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var f = form.elements;
      var lines = ['Здравствуйте! Хочу заказать букет.'];

      lines.push('Повод: ' + f.occasion.value);

      if (f.budget.value.trim()) {
        lines.push('Бюджет: ' + f.budget.value.trim() + ' ₽');
      }

      if (f.when.value.trim()) {
        lines.push('Дата и время: ' + f.when.value.trim());
      }

      lines.push('Получение: ' + f.method.value);

      if (f.method.value === 'Доставка' && f.address.value.trim()) {
        lines.push('Адрес: ' + f.address.value.trim());
      }

      if (f.wish.value.trim()) {
        lines.push('Пожелания: ' + f.wish.value.trim());
      }

      if (f.name.value.trim()) {
        lines.push('Меня зовут ' + f.name.value.trim());
      }

      window.open(wa(lines.join('\n')), '_blank', 'noopener');

      var note = document.getElementById('orderNote');

      if (note) {
        note.textContent = 'Открыли WhatsApp с вашим сообщением. Если ничего не открылось, позвоните: +7 (996) 331-37-49.';
      }
    });
  }

  var items = document.querySelectorAll('[data-reveal]');

  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) {
      el.classList.add('in');
    });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;

        var el = en.target;
        var sib = Array.prototype.slice.call(el.parentNode.children);

        el.style.transitionDelay = sib.indexOf(el) * 110 + 'ms';
        el.classList.add('in');

        io.unobserve(el);
      });
    }, { threshold: 0.2 });

    items.forEach(function (el) {
      io.observe(el);
    });
  }

  
  var b = document.getElementById('branch');

  if (b && !reduce) {
    var t = setTimeout(function () {
      b.classList.add('sway');
    }, 2700);

    b.addEventListener('click', function () {
      clearTimeout(t);

      b.classList.remove('grow', 'sway');
      void b.getBoundingClientRect();
      b.classList.add('grow');

      t = setTimeout(function () {
        b.classList.add('sway');
      }, 2700);
    });
  }
})();
