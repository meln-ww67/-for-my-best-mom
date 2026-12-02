
const products = [
  {
    id: 1,
    name: "Лавандовое настроение",
    price: 3200,
    description: "Нежная композиция в пастельных оттенках",
    image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700"
  },
  {
    id: 2,
    name: "Розовая мечта",
    price: 2800,
    description: "Романтичный букет из нежных цветов",
    image: "https://images.unsplash.com/photo-1520763185298-1b434c919102?w=700"
  },
  {
    id: 3,
    name: "Молочный сад",
    price: 4000,
    description: "Элегантная композиция в светлых тонах",
    image: "https://images.unsplash.com/photo-1526045478516-99145907023c?w=700"
  },
  {
    id: 4,
    name: "Цветочная нежность",
    price: 3500,
    description: "Яркие цветы для особенного дня",
    image: "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=700"
  },
  {
    id: 5,
    name: "Весенний день",
    price: 2900,
    description: "Лёгкая композиция с весенним настроением",
    image: "https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=700"
  },
  {
    id: 6,
    name: "Розовый рассвет",
    price: 4500,
    description: "Выразительный букет для ярких эмоций",
    image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=700"
  }
];

const CART_KEY = "lavandaCart";
const TELEGRAM_PHONE = "79234268461";

const TELEGRAM_URL = `https://t.me/+${TELEGRAM_PHONE}`;

function openTelegram() {
  window.open(TELEGRAM_URL, "_blank", "noopener,noreferrer");
}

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

function money(value) {
  return value.toLocaleString("ru-RU") + " ₽";
}

// ШАПКА САЙТА

const currentPage = document.body.dataset.page;

document.getElementById("header").innerHTML = `
<header class="site-header">
  <nav class="nav">
    <a class="logo" href="index.html">LAVANDA</a>

    <div class="nav-links">
      <a href="index.html" data-link="home">Главная</a>
      <a href="catalog.html" data-link="catalog">Каталог</a>
      <a href="about.html" data-link="about">О магазине</a>
      <a href="delivery.html" data-link="delivery">Доставка</a>
      <a href="contacts.html" data-link="contacts">Контакты</a>
    </div>

    <button class="cart-link" id="open-cart">
      Корзина <span class="cart-count" id="cart-count">0</span>
    </button>
  </nav>
</header>

<div class="cart-overlay" id="cart-overlay">
  <div class="cart-panel">
    <div class="cart-heading">
      <h2>Ваша корзина</h2>
      <button class="close-cart" id="close-cart">×</button>
    </div>
    <div id="cart-content"></div>
  </div>
</div>
`;

document.querySelector(`[data-link="${currentPage}"]`)?.classList.add("active");

// ПОДВАЛ САЙТА

document.getElementById("footer").innerHTML = `
<footer class="site-footer">
  <div class="footer-inner">
    <div>
      <a class="logo" href="index.html">LAVANDA</a>
      <p>Цветы для Ваших особенных моментов</p>
      <p>Томск, ул. Шевченко, 21</p>
      <p>
        <a href="${TELEGRAM_URL}" target="_blank" rel="noopener noreferrer">
          Написать в Telegram
        </a>
      </p>
    </div>

    <div class="footer-links">
      <a href="catalog.html">Каталог</a>
      <a href="about.html">О магазине</a>
      <a href="delivery.html">Доставка</a>
      <a href="contacts.html">Контакты</a>
    </div>
  </div>
</footer>
`;

// КАРТОЧКИ ТОВАРОВ

function productCard(product) {
  return `
    <article class="product-card">
      <img src="${product.image}" alt="${product.name}" loading="lazy">

      <div class="product-info">
        <h3>${product.name}</h3>
        <p>${product.description}</p>

        <div class="product-bottom">
          <span class="price">${money(product.price)}</span>

          <button class="add-button" data-add="${product.id}">
            В корзину +
          </button>
        </div>
      </div>
    </article>
  `;
}

const featured = document.getElementById("featured-products");

if (featured) {
  featured.innerHTML = products.slice(0, 3).map(productCard).join("");
}

const catalog = document.getElementById("catalog-products");

function renderCatalog() {
  if (!catalog) return;

  let list = [...products];
  const sort = document.getElementById("sort")?.value;

  if (sort === "cheap") {
    list.sort((a, b) => a.price - b.price);
  }

  if (sort === "expensive") {
    list.sort((a, b) => b.price - a.price);
  }

  catalog.innerHTML = list.map(productCard).join("");
}

renderCatalog();

document.getElementById("sort")?.addEventListener("change", renderCatalog);

// ДОБАВЛЕНИЕ ТОВАРОВ В КОРЗИНУ

document.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  const id = Number(button.dataset.add);
  const cart = getCart();
  const item = cart.find(product => product.id === id);

  if (item) {
    item.quantity++;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveCart(cart);

  const oldText = button.textContent;
  button.textContent = "Добавлено ✓";

  setTimeout(() => {
    button.textContent = oldText;
  }, 900);
});

// СЧЁТЧИК КОРЗИНЫ

function updateCartCount() {
  const count = getCart().reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const element = document.getElementById("cart-count");

  if (element) {
    element.textContent = count;
  }
}

// ОТОБРАЖЕНИЕ КОРЗИНЫ

function renderCart() {
  const content = document.getElementById("cart-content");
  if (!content) return;

  const cart = getCart();

  if (!cart.length) {
    content.innerHTML = `
      <p class="empty-cart">Ваша корзина пока пуста</p>
    `;
    return;
  }

  let total = 0;

  const itemsHTML = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return "";

    total += product.price * item.quantity;

    return `
      <div class="cart-item">
        <div>
          <strong>${product.name}</strong><br>
          <small>${money(product.price)} × ${item.quantity}</small>

          <div class="cart-actions">
            <button data-minus="${product.id}">−</button>
            <span>${item.quantity}</span>
            <button data-plus="${product.id}">+</button>
            <button data-remove="${product.id}">Удалить</button>
          </div>
        </div>

        <strong>${money(product.price * item.quantity)}</strong>
      </div>
    `;
  }).join("");

  content.innerHTML = `
    ${itemsHTML}

    <div class="cart-total">
      <strong>Итого:</strong>
      <strong>${money(total)}</strong>
    </div>

    <form class="checkout-form" id="checkout-form">
      <input name="name" placeholder="Ваше имя" required>

      <input
        name="phone"
        type="tel"
        placeholder="Ваш телефон"
        required
      >

      <textarea
        name="comment"
        placeholder="Комментарий к заказу"
      ></textarea>

      <button class="btn" type="submit">
        Оформить заказ
      </button>

      <small>
        После нажатия откроется Telegram с подготовленным заказом.
      </small>
    </form>
  `;
}

// ИЗМЕНЕНИЕ КОЛИЧЕСТВА ТОВАРОВ

document.addEventListener("click", event => {
  const cart = getCart();

  const plus = event.target.closest("[data-plus]");
  const minus = event.target.closest("[data-minus]");
  const remove = event.target.closest("[data-remove]");

  if (plus) {
    const item = cart.find(
      p => p.id === Number(plus.dataset.plus)
    );

    if (item) item.quantity++;

    saveCart(cart);
  }

  if (minus) {
    const item = cart.find(
      p => p.id === Number(minus.dataset.minus)
    );

    if (item) item.quantity--;

    saveCart(cart.filter(p => p.quantity > 0));
  }

  if (remove) {
    saveCart(
      cart.filter(p => p.id !== Number(remove.dataset.remove))
    );
  }
});

// ОФОРМЛЕНИЕ ЗАКАЗА ЧЕРЕЗ TELEGRAM

document.addEventListener("submit", event => {
  if (event.target.id !== "checkout-form") return;

  event.preventDefault();

  const form = event.target;
  const data = new FormData(form);
  const cart = getCart();

  if (!cart.length) return;

  let total = 0;

  const lines = [
    "Здравствуйте! Хочу оформить заказ в LAVANDA.",
    "",
    "Мой заказ:"
  ];

  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return;

    const sum = product.price * item.quantity;
    total += sum;

    lines.push(
      `${product.name} — ${item.quantity} шт. — ${money(sum)}`
    );
  });

  lines.push("");
  lines.push(`Итого: ${money(total)}`);
  lines.push(`Имя: ${data.get("name")}`);
  lines.push(`Телефон: ${data.get("phone")}`);
  lines.push(`Комментарий: ${data.get("comment") || "Нет"}`);

  const message = lines.join("\n");

  const shareURL =
    "https://t.me/share/url?url=" +
    encodeURIComponent(TELEGRAM_URL) +
    "&text=" +
    encodeURIComponent(message);

  window.open(shareURL, "_blank", "noopener,noreferrer");
});

// ОТКРЫТИЕ И ЗАКРЫТИЕ КОРЗИНЫ

document.getElementById("open-cart")?.addEventListener("click", () => {
  document.getElementById("cart-overlay").classList.add("open");
  renderCart();
});

document.getElementById("close-cart")?.addEventListener("click", () => {
  document.getElementById("cart-overlay").classList.remove("open");
});

document.getElementById("cart-overlay")?.addEventListener("click", event => {
  if (event.target.id === "cart-overlay") {
    event.currentTarget.classList.remove("open");
  }
});

// ЗАПУСК

updateCartCount();
renderCart();
