
(function () {
  "use strict";

  var P = [
    {
      id: 1,
      n: "«Зелёный акцент»",
      p: 3200,
      o: 3450,
      img: "images/zelenyj-akcent.jpg"
    },
    {
      id: 2,
      n: "«Пудровая лёгкость»",
      p: 2800,
      o: 3000,
      img: "images/pudrovaya-legkost.jpg"
    },
    {
      id: 3,
      n: "«Молочный сад»",
      p: 4000,
      o: 4200,
      img: "images/molochnyj-sad.jpg"
    }
  ];

  var FREE = 3000;
  var TG = "https://t.me/+79131136555";
  var cart = {};
  var lastOrder = "";
  var toastTimer = null;

  var ids = [
    "home",
    "catalog",
    "delivery",
    "about",
    "contacts",
    "bouquet",
    "cart",
    "checkout",
    "done"
  ];

  function $(id) {
    return document.getElementById(id);
  }

  function rub(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + "\u00a0₽";
  }

  function get(id) {
    return P.find(function (x) {
      return x.id === id;
    });
  }

  function loadCart() {
    try {
      var saved = JSON.parse(localStorage.getItem("verba-cart") || "{}");

      if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
        return {};
      }

      var result = {};

      Object.keys(saved).forEach(function (key) {
        var product = get(Number(key));
        var quantity = Number(saved[key]);

        if (
          product &&
          Number.isInteger(quantity) &&
          quantity > 0 &&
          quantity < 100
        ) {
          result[key] = quantity;
        }
      });

      return result;
    } catch (e) {
      return {};
    }
  }

  cart = loadCart();

  function save() {
    try {
      localStorage.setItem("verba-cart", JSON.stringify(cart));
    } catch (e) {}
  }

  function count() {
    var total = 0;

    Object.keys(cart).forEach(function (key) {
      total += cart[key];
    });

    return total;
  }

  function sum() {
    var total = 0;

    Object.keys(cart).forEach(function (key) {
      var b = get(Number(key));

      if (b) {
        total += b.p * cart[key];
      }
    });

    return total;
  }

  function pic(b) {
    return (
      '<div class="ph">' +
      '<img src="' + b.img + '" alt="' + b.n + '" loading="lazy">' +
      "</div>"
    );
  }

  function thumb(b) {
    return (
      '<img class="thumb" src="' +
      b.img +
      '" alt="' +
      b.n +
      '" loading="lazy">'
    );
  }

  function toast(message) {
    var el = $("verba-toast");

    if (!el) {
      el = document.createElement("div");
      el.id = "verba-toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }

    el.textContent = message;
    el.classList.remove("show");

    void el.offsetWidth;

    el.classList.add("show");

    if (toastTimer) {
      clearTimeout(toastTimer);
    }

    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2200);
  }

  function observeReveals() {
    var nodes = document.querySelectorAll(
      ".view.on h1, .view.on h2, .view.on .sub, .view.on .item, " +
      ".view.on .benefit, .view.on .cols > div, .view.on .note, " +
      ".view.on .detail, .view.on .sum, .view.on .info-card, " +
      ".view.on .contact-item"
    );

    nodes.forEach(function (el) {
      el.classList.add("reveal");
    });

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (el) {
        el.classList.add("visible");
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.06,
      rootMargin: "0px 0px -20px 0px"
    });

    nodes.forEach(function (el) {
      if (!el.classList.contains("visible")) {
        observer.observe(el);
      }
    });

    document.documentElement.classList.add("reveal-ready");
  }

  function add(id, direction) {
    var b = get(id);

    if (!b) return;

    cart[id] = (cart[id] || 0) + direction;

    if (cart[id] <= 0) {
      delete cart[id];
    }

    save();
    refresh();
  }

  function card(b) {
    return (
      '<div class="item">' +
        '<a class="pic" href="#bouquet-' + b.id + '">' +
          pic(b) +
          "<h3>" + b.n + "</h3>" +
        "</a>" +

        '<p class="price">' +
          rub(b.p) +
          " <s>" + rub(b.o) + "</s>" +
        "</p>" +

        '<div class="row">' +
          '<button class="btn sm" data-add="' + b.id + '">В корзину</button>' +
          '<a href="#bouquet-' + b.id + '">Подробнее ↗</a>' +
        "</div>" +
      "</div>"
    );
  }

  function grids() {
    var html = P.map(card).join("");

    $("g-home").innerHTML = html;
    $("g-cat").innerHTML = html;
  }

  function detail(id) {
    var b = get(id);

    if (!b) {
      return (
        "<h2>Букет не найден</h2>" +
        '<p><a class="back" href="#catalog">Вернуться в каталог</a></p>'
      );
    }

    return (
      '<a class="back" href="#catalog">← Вернуться в каталог</a>' +

      '<div class="detail">' +

        pic(b) +

        "<div>" +
          '<div class="eyebrow">КОЛЛЕКЦИЯ VERBA</div>' +
          "<h2>" + b.n + "</h2>" +

          '<p class="price">' +
            rub(b.p) +
            " <s>" + rub(b.o) + "</s>" +
          "</p>" +

          '<p class="sub">' +
            "Состав и размер уточняйте у флориста в Telegram. " +
            "Перед отправкой пришлём фото готового букета." +
          "</p>" +

          '<div class="actions">' +
            '<button class="btn" data-add="' + b.id + '">' +
              "Добавить в корзину" +
            "</button>" +

            '<a class="btn alt" href="#cart">Перейти в корзину</a>' +
          "</div>" +
        "</div>" +

      "</div>"
    );
  }

  function cartView() {
    var productIds = Object.keys(cart).filter(function (key) {
      return get(Number(key));
    });

    if (!productIds.length) {
      return (
        "<h2>Ваша корзина</h2>" +
        '<p class="sub">Пока здесь пусто. Самое время выбрать красивый букет.</p>' +
        '<a class="btn" href="#catalog">Перейти в каталог ↗</a>'
      );
    }

    var rows = productIds.map(function (key) {
      var b = get(Number(key));
      var q = cart[key];

      return (
        '<div class="ci">' +

          thumb(b) +

          "<div>" +
            "<h3>" + b.n + "</h3>" +
            '<p class="price">' + rub(b.p) + "</p>" +
          "</div>" +

          '<div class="qty">' +
            '<button data-add="' + b.id + '" data-d="-1" aria-label="Уменьшить количество">−</button>' +
            "<span>" + q + "</span>" +
            '<button data-add="' + b.id + '" data-d="1" aria-label="Увеличить количество">+</button>' +
          "</div>" +

          "<strong>" + rub(b.p * q) + "</strong>" +

          '<button class="rm" data-rm="' + b.id + '">Убрать</button>' +

        "</div>"
      );
    }).join("");

    var total = sum();

    var deliveryText = total >= FREE
      ? "Отлично! Доставка по Томску бесплатная."
      : "До бесплатной доставки не хватает " + rub(FREE - total) + ".";

    return (
      "<h2>Ваша корзина</h2>" +

      '<p class="sub">Проверьте выбранные букеты перед оформлением.</p>' +

      '<div class="cl">' + rows + "</div>" +

      '<div class="total">' +
        "<span>Итого</span>" +
        "<span>" + rub(total) + "</span>" +
      "</div>" +

      '<p class="free">' + deliveryText + "</p>" +

      '<div class="actions">' +
        '<a class="btn" href="#checkout">Оформить заказ ↗</a>' +
        '<a class="btn alt" href="#catalog">Продолжить покупки</a>' +
      "</div>"
    );
  }

  function checkoutView() {
    if (!count()) {
      return (
        "<h2>Оформление заказа</h2>" +
        '<p class="sub">Сначала добавьте букет в корзину.</p>' +
        '<a class="btn" href="#catalog">Перейти в каталог</a>'
      );
    }

    var total = sum();

    var lines = Object.keys(cart).map(function (key) {
      var b = get(Number(key));

      return (
        "<p>" +
          "<span>" + b.n + " × " + cart[key] + "</span>" +
          "<span>" + rub(b.p * cart[key]) + "</span>" +
        "</p>"
      );
    }).join("");

    return (
      "<h2>Оформление заказа</h2>" +

      '<p class="sub">Заполните данные, чтобы флорист мог связаться с Вами.</p>' +

      '<div class="co">' +

        '<form id="f" novalidate>' +

          '<label for="nm">Ваше имя</label>' +
          '<input type="text" id="nm" autocomplete="name" required>' +

          '<label for="ph">Телефон</label>' +
          '<input type="tel" id="ph" autocomplete="tel" placeholder="+7 900 000-00-00" required>' +

          "<label>Способ получения</label>" +

          '<div class="opts">' +
            '<label><input type="radio" name="m" value="d" checked> Доставка</label>' +
            '<label><input type="radio" name="m" value="s"> Самовывоз</label>' +
          "</div>" +

          '<div id="ad">' +
            '<label for="adr">Адрес доставки</label>' +
            '<input type="text" id="adr" autocomplete="street-address">' +
          "</div>" +

          '<label for="tm">Желаемая дата и время</label>' +
          '<input type="text" id="tm" placeholder="Например, завтра к 15:00">' +

          '<label for="cm">Комментарий или текст открытки</label>' +
          '<textarea id="cm" rows="3"></textarea>' +

          '<p class="err" id="er" role="alert"></p>' +

          '<button class="btn" type="submit">Подтвердить заказ ↗</button>' +

        "</form>" +

        '<div class="sum">' +
          "<h3>Ваш заказ</h3>" +
          lines +
          "<p><strong>Итого</strong><strong>" + rub(total) + "</strong></p>" +
          '<p style="color:var(--muted);font-size:12px">' +
            (total >= FREE
              ? "Доставка по Томску бесплатная."
              : "Стоимость доставки уточнит флорист.") +
          "</p>" +
        "</div>" +

      "</div>"
    );
  }

  function build(data) {
    var total = sum();

    var lines = [
      "Заказ с сайта VERBA",
      "",
      "Букеты:"
    ];

    Object.keys(cart).forEach(function (key) {
      var b = get(Number(key));

      if (b) {
        lines.push(
          b.n + " × " + cart[key] + " = " +
          rub(b.p * cart[key])
        );
      }
    });

    lines.push(
      "",
      "Итого: " + rub(total),
      "Получение: " + (
        data.m === "d"
          ? "доставка, " + data.adr
          : "самовывоз"
      ),
      "Когда: " + (data.tm || "не указано"),
      "Имя: " + data.nm,
      "Телефон: " + data.ph
    );

    if (data.cm) {
      lines.push("Комментарий: " + data.cm);
    }

    return lines.join("\n");
  }

  function doneView() {
    return (
      "<h2>Заказ почти готов!</h2>" +

      '<p class="sub">' +
        "Проверьте сообщение и отправьте его флористу. " +
        "Заказ будет подтверждён после согласования в Telegram." +
      "</p>" +

      '<pre class="ord" id="ot"></pre>' +

      '<div class="actions">' +
        '<a class="btn" id="tgl" href="' + TG + '" target="_blank" rel="noopener">' +
          "Отправить в Telegram ↗" +
        "</a>" +

        '<a class="btn alt" href="https://vk.me/verba_lavka" target="_blank" rel="noopener">' +
          "Написать во ВКонтакте" +
        "</a>" +

        '<button class="btn alt" id="cp">Скопировать текст</button>' +
      "</div>" +

      '<p class="free" id="cpd" aria-live="polite"></p>'
    );
  }

  function updateCartLink() {
    var link = $("cartlink");

    if (!link) return;

    link.textContent = count()
      ? "Корзина (" + count() + ")"
      : "Корзина";
  }

  function refresh() {
    updateCartLink();
    route(true);
  }

  function route(keepScroll) {
    var hash = (location.hash || "").replace("#", "");
    var current = hash;
    var match = /^bouquet-(\d+)$/.exec(hash);

    if (match) {
      current = "bouquet";
      $("bouquet").innerHTML = detail(Number(match[1]));
    } else if (ids.indexOf(hash) < 0 || hash === "bouquet") {
      current = "home";
    }

    if (current === "cart") {
      $("cart").innerHTML = cartView();
    }

    if (current === "checkout") {
      $("checkout").innerHTML = checkoutView();
      wire();
    }

    if (current === "done") {
      if (!lastOrder) {
        location.hash = "#catalog";
        return;
      }

      $("done").innerHTML = doneView();
      $("ot").textContent = lastOrder;

      $("tgl").href = TG + "?text=" + encodeURIComponent(lastOrder);
    }

    ids.forEach(function (id) {
      $(id).classList.toggle("on", id === current);
    });

    Array.prototype.forEach.call(
      document.querySelectorAll("#nav a"),
      function (link) {
        var href = link.getAttribute("href");

        if (
          href === "#" + current ||
          (current === "bouquet" && href === "#catalog")
        ) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    );

    if (!keepScroll) {
      window.scrollTo(0, 0);
    }

    observeReveals();
  }

  function wire() {
    var form = $("f");

    if (!form) return;

    Array.prototype.forEach.call(
      form.querySelectorAll('input[name="m"]'),
      function (radio) {
        radio.addEventListener("change", function () {
          $("ad").style.display =
            form.m.value === "d" ? "block" : "none";
        });
      }
    );

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var data = {
        nm: $("nm").value.trim(),
        ph: $("ph").value.trim(),
        m: form.m.value,
        adr: $("adr").value.trim(),
        tm: $("tm").value.trim(),
        cm: $("cm").value.trim()
      };

      var phoneDigits = data.ph.replace(/\D/g, "");

      if (!data.nm || phoneDigits.length < 10) {
        $("er").textContent = "Укажите имя и корректный номер телефона.";
        return;
      }

      if (data.m === "d" && !data.adr) {
        $("er").textContent = "Укажите адрес доставки.";
        return;
      }

      lastOrder = build(data);

      cart = {};
      save();
      updateCartLink();

      location.hash = "#done";
    });
  }

  function copyOrder() {
    var message = $("cpd");

    if (!lastOrder || !message) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastOrder)
        .then(function () {
          message.textContent = "Текст заказа скопирован.";
        })
        .catch(function () {
          message.textContent = "Не удалось скопировать. Выделите текст вручную.";
        });
    } else {
      message.textContent = "Выделите текст заказа и скопируйте вручную.";
    }
  }

  document.addEventListener("click", function (event) {
    var target = event.target.closest
      ? event.target.closest("[data-add], [data-rm], #cp")
      : event.target;

    if (!target) return;

    if (target.dataset && target.dataset.add) {
      var id = Number(target.dataset.add);
      var direction = target.dataset.d
        ? Number(target.dataset.d)
        : 1;

      if (!get(id)) return;

      add(id, direction);

      if (!target.dataset.d) {
        toast("Букет добавлен в корзину");

        if (target.tagName === "BUTTON") {
          var oldText = target.textContent;

          target.textContent = "Добавлено ✓";

          setTimeout(function () {
            target.textContent = oldText;
          }, 1200);
        }
      }

      return;
    }

    if (target.dataset && target.dataset.rm) {
      delete cart[target.dataset.rm];
      save();
      refresh();
      toast("Букет удалён из корзины");
      return;
    }

    if (target.id === "cp") {
      copyOrder();
    }
  });

  window.addEventListener("hashchange", function () {
    route(false);
  });

  grids();
  updateCartLink();
  route(false);

})();
