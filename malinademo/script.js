
const products = [
  {
    id: 1,
    name: "Хризантема маме",
    price: 2300,
    description: "Нежный букет из хризантем — прекрасный способ выразить заботу и внимание.",
    size: "50 × 50 см",
    composition: "7 хризантем",
    image: "https://content2.flowwow-images.com/data/flowers/1000x1000/22/1795117728_75321722.jpg"
  },
  {
    id: 2,
    name: "Букет хризантем",
    price: 2900,
    description: "Объёмная композиция из свежих хризантем для особенного момента.",
    size: "50 × 50 см",
    composition: "7 хризантем",
    image: "https://content2.flowwow-images.com/data/flowers/1000x1000/39/1795117730_99108539.jpg"
  },
  {
    id: 3,
    name: "Цветочное настроение",
    price: 0,
    description: "Элегантная цветочная композиция. Стоимость и состав уточняются у магазина.",
    size: "Уточняется",
    composition: "Состав уточняется",
    image: "https://content2.flowwow-images.com/data/flowers/1000x1000/15/1795117732_27378615.jpg"
  }
];

// КОНТАКТЫ MALINA
const CONTACTS = {
  vk: "https://vk.ru/id1130472778",
  instagram: "https://www.instagram.com/malina_flowers_belovo/",
  whatsapp: "79661731743"
};

const CART_KEY = "malina-cart";

const money = value =>
  value ? value.toLocaleString("ru-RU") + " ₽" : "Цена уточняется";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
  renderCart();
}

function addToCart(id) {
  const product = products.find(item => item.id === Number(id));
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id: product.id, quantity: 1 });
  }

  saveCart(cart);
  openCart();
}

function changeQuantity(id, amount) {
  const cart = getCart();
  const item = cart.find(item => item.id === Number(id));
  if (!item) return;

  item.quantity += amount;
  saveCart(cart.filter(item => item.quantity > 0));
}

function removeFromCart(id) {
  saveCart(getCart().filter(item => item.id !== Number(id)));
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.quantity, 0);

  document.querySelectorAll("[data-cart-count]").forEach(el => {
    el.textContent = count;
  });
}

// КАТАЛОГ
function renderProducts() {
  const container = document.querySelector("#products");
  if (!container) return;

  container.innerHTML = products.map(product => `
    <article class="product-card">
      <a class="product-photo" href="product.html?id=${product.id}">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-tag">MALINA</span>
      </a>

      <div class="product-info">
        <h3>
          <a href="product.html?id=${product.id}">${product.name}</a>
        </h3>

        <p>${product.composition}</p>

        <div class="product-bottom">
          <strong>${money(product.price)}</strong>
          <a class="product-arrow" href="product.html?id=${product.id}" aria-label="Подробнее">↗</a>
        </div>

        <button class="add-button" data-add="${product.id}">
          Добавить в корзину
        </button>
      </div>
    </article>
  `).join("");
}

// СТРАНИЦА БУКЕТА
function renderProduct() {
  const container = document.querySelector("#productDetails");
  if (!container) return;

  const id = Number(new URLSearchParams(location.search).get("id"));
  const product = products.find(item => item.id === id);

  if (!product) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>Букет не найден</h2>
        <a class="primary-button" href="catalog.html">Вернуться в каталог</a>
      </div>
    `;
    return;
  }

  document.title = `${product.name} — MALINA`;

  container.innerHTML = `
    <div class="product-detail-image">
      <img src="${product.image}" alt="${product.name}">
    </div>

    <div class="product-detail-info">
      <div class="section-tag">КОЛЛЕКЦИЯ MALINA</div>

      <h1>${product.name}</h1>

      <div class="detail-price">${money(product.price)}</div>

      <p class="detail-description">${product.description}</p>

      <div class="detail-specs">
        <div>
          <span>Состав</span>
          <strong>${product.composition}</strong>
        </div>

        <div>
          <span>Размер</span>
          <strong>${product.size}</strong>
        </div>
      </div>

      <button class="primary-button detail-add" data-add="${product.id}">
        Добавить в корзину ↗
      </button>

      <a class="text-link" href="catalog.html">← Вернуться в каталог</a>

      <p class="demo-note">
        Наличие и актуальную стоимость можно уточнить у магазина.
      </p>
    </div>
  `;
}

// КОРЗИНА
function renderCart() {
  const container = document.querySelector("#cartItems");
  const totalElement = document.querySelector("#cartTotal");

  if (!container || !totalElement) return;

  const cart = getCart();

  if (!cart.length) {
    container.innerHTML = `
      <div class="empty-state">
        <p>Ваша корзина пока пуста.</p>
        <a href="catalog.html" class="text-link">Перейти в каталог ↗</a>
      </div>
    `;

    totalElement.textContent = "0 ₽";
    return;
  }

  let total = 0;
  let hasUnknownPrice = false;

  container.innerHTML = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return "";

    total += product.price * item.quantity;

    if (!product.price) hasUnknownPrice = true;

    return `
      <div class="cart-item">
        <img src="${product.image}" alt="${product.name}">

        <div class="cart-item-info">
          <h3>${product.name}</h3>
          <p>${money(product.price)}</p>

          <div class="qty-controls">
            <button data-quantity="${product.id}" data-change="-1">−</button>
            <span>${item.quantity}</span>
            <button data-quantity="${product.id}" data-change="1">+</button>
            <button class="remove-item" data-remove="${product.id}">Удалить</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  totalElement.textContent =
    money(total) + (hasUnknownPrice ? " + уточнение" : "");
}

// ОТКРЫТИЕ И ЗАКРЫТИЕ КОРЗИНЫ
function openCart() {
  document.querySelector("#cartPanel")?.classList.add("active");
  document.querySelector("#overlay")?.classList.add("active");
  document.body.classList.add("locked");
}

function closeCart() {
  document.querySelector("#cartPanel")?.classList.remove("active");
  document.querySelector("#overlay")?.classList.remove("active");
  document.body.classList.remove("locked");
}

// ОФОРМЛЕНИЕ
function openCheckout() {
  if (!getCart().length) {
    alert("Сначала добавьте букет в корзину.");
    return;
  }

  closeCart();
  document.querySelector("#checkoutModal")?.classList.add("active");
}

// СОЗДАНИЕ ШАПКИ И ПОДВАЛА
function createLayout() {
  const header = document.querySelector("#siteHeader");
  const footer = document.querySelector("#siteFooter");

  if (header) {
    header.innerHTML = `
      <header class="header">
        <a href="index.html" class="logo">MALINA<span>.</span></a>

        <nav class="nav">
          <a href="index.html">Главная</a>
          <a href="catalog.html">Букеты</a>
          <a href="about.html">О студии</a>
          <a href="delivery.html">Доставка</a>
          <a href="contacts.html">Контакты</a>
        </nav>

        <div style="display:flex;align-items:center;gap:12px;">
          <a href="${CONTACTS.vk}" target="_blank" rel="noopener" aria-label="ВКонтакте">VK</a>
          <a href="${CONTACTS.instagram}" target="_blank" rel="noopener" aria-label="Instagram">IG</a>
          <button class="cart-button" id="openCart">
            Корзина <span data-cart-count>0</span>
          </button>
        </div>
      </header>
    `;
  }

  if (footer) {
    footer.innerHTML = `
      <footer class="footer">
        <div>
          <a href="index.html" class="logo">MALINA<span>.</span></a>
          <p>Цветы с настроением.</p>
        </div>

        <div class="footer-links">
          <a href="catalog.html">Каталог</a>
          <a href="delivery.html">Доставка</a>
          <a href="contacts.html">Контакты</a>
        </div>

        <div class="footer-links">
          <a href="${CONTACTS.vk}" target="_blank" rel="noopener">ВКонтакте</a>
          <a href="${CONTACTS.instagram}" target="_blank" rel="noopener">Instagram</a>
          <a href="https://wa.me/${CONTACTS.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
        </div>

        <span>© 2026 MALINA</span>
      </footer>
    `;
  }

  document.body.insertAdjacentHTML("beforeend", `
    <div class="overlay" id="overlay"></div>

    <aside class="cart-panel" id="cartPanel">
      <div class="cart-head">
        <h2>Ваша корзина</h2>
        <button class="close-button" id="closeCart">×</button>
      </div>

      <div id="cartItems" class="cart-items"></div>

      <div class="cart-bottom">
        <div class="cart-total">
          <span>Итого</span>
          <strong id="cartTotal">0 ₽</strong>
        </div>

        <button class="primary-button full-button" id="checkoutButton">
          Оформить заказ ↗
        </button>

        <p class="demo-note">
          После заполнения формы Вы перейдёте в WhatsApp для отправки заявки магазину.
        </p>
      </div>
    </aside>

    <div class="modal" id="checkoutModal">
      <div class="modal-card">
        <button class="close-button modal-close" id="closeModal">×</button>

        <div class="section-tag">ВАШ ЗАКАЗ</div>
        <h2>Оформление <em>заказа</em></h2>

        <form id="checkoutForm">
          <label>
            Ваше имя
            <input name="name" required placeholder="Как к Вам обращаться">
          </label>

          <label>
            Номер телефона
            <input name="phone" type="tel" required placeholder="+7 ___ ___-__-__">
          </label>

          <label>
            Комментарий
            <textarea name="comment" rows="3" placeholder="Пожелания к заказу"></textarea>
          </label>

          <button class="primary-button full-button" type="submit">
            Отправить заявку в WhatsApp ↗
          </button>
        </form>

        <p class="demo-note">
          Сообщение откроется в WhatsApp. Для отправки заявки нажмите кнопку отправки в приложении.
        </p>
      </div>
    </div>
  `);
}

// ОБРАБОТЧИКИ КНОПОК
document.addEventListener("click", event => {
  const add = event.target.closest("[data-add]");
  if (add) addToCart(add.dataset.add);

  const quantity = event.target.closest("[data-quantity]");
  if (quantity) {
    changeQuantity(
      quantity.dataset.quantity,
      Number(quantity.dataset.change)
    );
  }

  const remove = event.target.closest("[data-remove]");
  if (remove) removeFromCart(remove.dataset.remove);

  if (event.target.closest("#openCart")) openCart();

  if (
    event.target.closest("#closeCart") ||
    event.target.id === "overlay"
  ) {
    closeCart();
  }

  if (event.target.closest("#checkoutButton")) openCheckout();

  if (event.target.closest("#closeModal")) {
    document.querySelector("#checkoutModal")?.classList.remove("active");
  }

  if (event.target.id === "checkoutModal") {
    event.target.classList.remove("active");
  }
});

// ФОРМИРОВАНИЕ ЗАКАЗА И ПЕРЕХОД В WHATSAPP
document.addEventListener("submit", event => {
  if (event.target.id !== "checkoutForm") return;

  event.preventDefault();

  const form = new FormData(event.target);
  const cart = getCart();

  const lines = cart.map(item => {
    const product = products.find(p => p.id === item.id);

    if (!product) return "";

    return `${product.name} — ${item.quantity} шт. — ${
      product.price
        ? money(product.price * item.quantity)
        : "стоимость уточняется"
    }`;
  }).filter(Boolean);

  const total = cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  const hasUnknownPrice = cart.some(item => {
    const product = products.find(p => p.id === item.id);
    return product && !product.price;
  });

  const message = [
    "Здравствуйте! Хочу оформить заказ в MALINA.",
    "",
    `Имя: ${form.get("name")}`,
    `Телефон: ${form.get("phone")}`,
    "",
    "Мой заказ:",
    ...lines,
    "",
    `Итого: ${money(total)}${hasUnknownPrice ? " (есть букет с уточняемой стоимостью)" : ""}`,
    "",
    `Комментарий: ${form.get("comment") || "Нет"}`
  ].join("\n");

  const whatsappURL =
    `https://wa.me/${CONTACTS.whatsapp}?text=${encodeURIComponent(message)}`;

  window.open(whatsappURL, "_blank", "noopener,noreferrer");

  document.querySelector("#checkoutModal")?.classList.remove("active");
});

// ЗАПУСК
createLayout();
renderProducts();
renderProduct();
updateCartCount();
renderCart();
