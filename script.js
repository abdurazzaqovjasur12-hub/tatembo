document.addEventListener('DOMContentLoaded', () => {
  const cards = [...document.querySelectorAll('.cards')];
  const STORAGE_KEY = 'totemboCart';
  const cart = loadCart();
  const overlay = document.getElementById('cartOverlay');
  const itemsEl = document.getElementById('cartItems');
  const emptyEl = document.getElementById('cartEmpty');
  const totalEl = document.getElementById('cartTotal');
  const countEl = document.getElementById('cartCount');
  const form = document.getElementById('checkoutForm');
  const success = document.getElementById('orderSuccess');

  const money = n => new Intl.NumberFormat('ru-RU').format(n) + ' UZS';
  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ===== LANGUAGE (RU / UZ) =====
  // Russian is the page's original language; this maps Russian text → Uzbek (Latin).
  // Product names and prices are intentionally not translated.
  const LANG_KEY = 'totemboLang';
  const UZ = {
    // header / navigation
    'Часы': 'Soatlar', 'Кольца': 'Uzuklar', 'Серьги': 'Sirg‘alar', 'Браслеты': 'Bilaguzuklar',
    'Клатчи': 'Klatchlar', 'Цепочки': 'Zanjirlar', 'Меню': 'Menyu',
    // products / sections
    'Мужские часы': 'Erkaklar soati', 'Лидеры продаж': 'Eng ko‘p sotilganlar', 'Еще': 'Yana',
    'Последние новости': 'So‘nggi yangiliklar', 'Советы': 'Maslahatlar',
    'Как выбрать первые японские часы – советы эксперта': 'Birinchi yapon soatini qanday tanlash kerak – mutaxassis maslahatlari',
    'Задумавшись о том, какие японские часы приобрести, следует держать в уме следующие цифры: в Японии существуют около 2800 фирм, так или иначе связанных с часовым ...':
      'Qaysi yapon soatini sotib olishni o‘ylayotganda quyidagi raqamlarni yodda tutish kerak: Yaponiyada soatsozlik bilan u yoki bu tarzda bog‘liq 2800 ga yaqin kompaniya mavjud ...',
    'HAIQIN Мужские роскошные механические часы приобрести': 'HAIQIN erkaklar uchun hashamatli mexanik soatlarini xarid qiling',
    'Водонепроницаемые часы с двойным турбийоном мужские автоматические часы — купить товар онлайн с бесплатной доставкой до всему миру!':
      'Ikki turbiyonli, suv o‘tkazmaydigan erkaklar avtomatik soati — butun dunyo bo‘ylab bepul yetkazib berish bilan onlayn xarid qiling!',
    // footer
    'Скидки': 'Chegirmalar', 'Блог': 'Blog', 'Частые вопросы': 'Ko‘p beriladigan savollar', 'Доставка': 'Yetkazib berish',
    'Гарантия': 'Kafolat', 'Возврат': 'Qaytarish', 'Товары': 'Mahsulotlar', 'Контакты': 'Kontaktlar',
    'Ул. Аския, Яккасарайский район, Ташкент, Узбекистан': 'Asqiya ko‘chasi, Yakkasaroy tumani, Toshkent, O‘zbekiston',
    'СОЦИАЛЬНЫЕ СЕТИ': 'IJTIMOIY TARMOQLAR',
    // cart / checkout
    'Корзина': 'Savat', 'Корзина пока пустая': 'Savat hozircha bo‘sh', 'Итого:': 'Jami:', 'Заказать': 'Buyurtma berish',
    'Подтвердить заказ': 'Buyurtmani tasdiqlash', 'Ваше имя': 'Ismingiz', 'Номер телефона': 'Telefon raqami',
    'Введите номер телефона, например +998 97 777 77 97': 'Telefon raqamini kiriting, masalan +998 97 777 77 97',
    'Введите ваше имя': 'Ismingizni kiriting', 'Удалить': 'O‘chirish', 'Закрыть': 'Yopish',
    'Добавить в корзину': 'Savatga qo‘shish', 'Сначала добавьте товар в корзину.': 'Avval savatga mahsulot qo‘shing.',
    'Заказ принят! Товаров: {n}. Мы свяжемся с вами по телефону.': 'Buyurtma qabul qilindi! Mahsulotlar: {n}. Siz bilan telefon orqali bog‘lanamiz.',
    // wishlist
    'Избранное': 'Sevimlilar', 'В избранном пока ничего нет': 'Sevimlilar ro‘yxati hozircha bo‘sh',
    'Добавить в избранное': 'Sevimlilarga qo‘shish', 'Убрать из избранного': 'Sevimlilardan olib tashlash', 'В корзину': 'Savatga',
    // search
    'Поиск': 'Qidiruv', 'Поиск товаров': 'Mahsulotlarni qidirish', 'Поиск: Rolex, Cartier, 950 000…': 'Qidiruv: Rolex, Cartier, 950 000…',
    'Введите название часов или цену': 'Soat nomini yoki narxini kiriting', 'Найдено: {n}': 'Topildi: {n}',
    'По запросу «{q}» ничего не найдено': '«{q}» bo‘yicha hech narsa topilmadi',
    // account
    'Личный кабинет': 'Shaxsiy kabinet', 'Личный кабинет: {name}': 'Shaxsiy kabinet: {name}', 'Вход': 'Kirish', 'Войти': 'Kirish',
    'Войдите, чтобы быстрее оформлять заказы и видеть историю покупок.': 'Buyurtmalarni tezroq rasmiylashtirish va xaridlar tarixini ko‘rish uchun kiring.',
    // theme
    'Тёмная тема': 'Tungi rejim', 'Светлая тема': 'Kunduzgi rejim',
    'Здравствуйте,': 'Assalomu alaykum,', 'Мои заказы': 'Mening buyurtmalarim', 'Выйти': 'Chiqish', 'Заказов пока нет': 'Hozircha buyurtmalar yo‘q',
  };
  let lang = (() => { try { return localStorage.getItem(LANG_KEY) === 'uz' ? 'uz' : 'ru'; } catch { return 'ru'; } })();
  // t('Найдено: {n}', { n: 3 }) → text in the current language with values filled in
  const t = (ru, vars = {}) => {
    let s = lang === 'uz' && UZ[ru] ? UZ[ru] : ru;
    for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  };

  // Cart is persisted so it survives page reloads / navigation.
  function loadCart() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(data)) return [];
      return data.filter(x => x && typeof x.title === 'string' && typeof x.image === 'string'
        && Number.isFinite(x.price) && x.price >= 0 && Number.isInteger(x.qty) && x.qty > 0);
    } catch {
      return []; // corrupted JSON or storage unavailable
    }
  }
  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch { /* storage full/blocked: cart still works in memory */ }
  }
  const getProduct = card => {
    const img = card.querySelector('.img_card');
    const title = card.querySelector('.cards_h3')?.textContent.trim() || 'Товар';
    const priceText = [...card.querySelectorAll('.cards_p')].pop()?.textContent.replace(/[^0-9]/g, '') || '0';
    return { title, price: Number(priceText), image: img?.getAttribute('src') || '' };
  };

  // image is part of the identity: two different watches share the name "Cartier" and the same price
  const sameProduct = (a, b) => a.title === b.title && a.price === b.price && a.image === b.image;

  // card icons: cart adds to the cart, heart toggles the wishlist
  cards.forEach(card => {
    const addIcon = card.querySelector('.add-to-cart');
    addIcon?.addEventListener('click', () => add(getProduct(card)));
    const wishIcon = card.querySelector('.add-to-wish');
    wishIcon?.addEventListener('click', () => toggleWish(getProduct(card)));
  });

  function add(product) {
    const found = cart.find(x => sameProduct(x, product));
    if (found) found.qty++;
    else cart.push({ ...product, qty: 1 });
    render();
    closeWish();
    openCart();
  }

  function render() {
    const totalCount = cart.reduce((s, x) => s + x.qty, 0);
    const total = cart.reduce((s, x) => s + x.price * x.qty, 0);
    countEl.textContent = totalCount;
    countEl.classList.toggle('show', totalCount > 0);
    emptyEl.style.display = cart.length ? 'none' : 'block';
    if (!cart.length) form.classList.remove('visible');
    itemsEl.innerHTML = cart.map((x, i) => `
      <div class="cart-item">
        <img src="${escapeHtml(x.image)}" alt="">
        <div class="cart-item-info"><b>${escapeHtml(x.title)}</b><span>${money(x.price)}</span></div>
        <div class="qty"><button data-i="${i}" data-a="-">−</button><b>${x.qty}</b><button data-i="${i}" data-a="+">+</button></div>
        <button class="remove-item" data-remove="${i}" aria-label="${t('Удалить')}">&times;</button>
      </div>`).join('');
    totalEl.textContent = money(total);
    saveCart();

    itemsEl.querySelectorAll('[data-a]').forEach(btn => btn.onclick = () => {
      const i = +btn.dataset.i;
      cart[i].qty += btn.dataset.a === '+' ? 1 : -1;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      render();
    });
    itemsEl.querySelectorAll('[data-remove]').forEach(btn => btn.onclick = () => {
      cart.splice(+btn.dataset.remove, 1); render();
    });
  }

  function openCart() {
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cart-open');
    success.textContent = '';
  }
  function closeCart() {
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cart-open');
  }

  document.getElementById('openCart').addEventListener('click', openCart);
  document.getElementById('closeCart').addEventListener('click', closeCart);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeCart(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); closeWish(); closeSearch(); closeUser(); } });

  document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (!cart.length) { success.textContent = t('Сначала добавьте товар в корзину.'); success.className = 'order-success error'; return; }
    prefillCheckout();
    form.classList.add('visible');
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!cart.length) return;
    success.className = 'order-success ok';
    success.textContent = t('Заказ принят! Товаров: {n}. Мы свяжемся с вами по телефону.', { n: cart.reduce((s, x) => s + x.qty, 0) });
    saveOrder(document.getElementById('customerName').value.trim(), document.getElementById('customerPhone').value.trim(), cart);
    form.reset();
    // order placed: empty the cart so it can't be submitted twice
    cart.length = 0;
    render();
  });

  // ===== WISHLIST (Избранное) =====
  const WISH_KEY = 'totemboWishlist';
  const wishOverlay = document.getElementById('wishOverlay');
  const wishItemsEl = document.getElementById('wishItems');
  const wishEmptyEl = document.getElementById('wishEmpty');
  const wishCountEl = document.getElementById('wishCount');
  const wish = loadWish();

  function loadWish() {
    try {
      const data = JSON.parse(localStorage.getItem(WISH_KEY) || '[]');
      if (!Array.isArray(data)) return [];
      return data.filter(x => x && typeof x.title === 'string' && typeof x.image === 'string'
        && Number.isFinite(x.price) && x.price >= 0)
        .map(({ title, price, image }) => ({ title, price, image }));
    } catch {
      return [];
    }
  }
  function saveWish() {
    try { localStorage.setItem(WISH_KEY, JSON.stringify(wish)); } catch { /* storage full/blocked */ }
  }

  function toggleWish(product) {
    const i = wish.findIndex(x => sameProduct(x, product));
    if (i >= 0) wish.splice(i, 1);
    else {
      wish.push(product);
      // small "bump" on the header heart so the user sees where it went
      wishCountEl.classList.remove('bump');
      void wishCountEl.offsetWidth;
      wishCountEl.classList.add('bump');
    }
    renderWish();
  }

  function renderWish() {
    wishCountEl.textContent = wish.length;
    wishCountEl.classList.toggle('show', wish.length > 0);
    wishEmptyEl.style.display = wish.length ? 'none' : 'block';
    wishItemsEl.innerHTML = wish.map((x, i) => `
      <div class="cart-item">
        <img src="${escapeHtml(x.image)}" alt="">
        <div class="cart-item-info"><b>${escapeHtml(x.title)}</b><span>${money(x.price)}</span></div>
        <button class="wish-to-cart" data-cart="${i}" type="button">${t('В корзину')}</button>
        <button class="remove-item" data-unwish="${i}" aria-label="${t('Удалить')}">&times;</button>
      </div>`).join('');
    saveWish();

    wishItemsEl.querySelectorAll('[data-cart]').forEach(btn => btn.onclick = () => add(wish[+btn.dataset.cart]));
    wishItemsEl.querySelectorAll('[data-unwish]').forEach(btn => btn.onclick = () => {
      wish.splice(+btn.dataset.unwish, 1); renderWish();
    });

    // keep the hearts on the cards in sync (filled = in wishlist)
    cards.forEach(card => {
      const btn = card.querySelector('.add-to-wish');
      if (!btn) return;
      const on = wish.some(x => sameProduct(x, getProduct(card)));
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', t(on ? 'Убрать из избранного' : 'Добавить в избранное'));
      const icon = btn.querySelector('i');
      icon.classList.toggle('fas', on);
      icon.classList.toggle('far', !on);
    });
  }

  function openWish() {
    closeCart();
    wishOverlay.classList.add('active');
    wishOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cart-open');
  }
  function closeWish() {
    if (!wishOverlay.classList.contains('active')) return;
    wishOverlay.classList.remove('active');
    wishOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cart-open');
  }

  document.getElementById('openWish').addEventListener('click', openWish);
  document.getElementById('closeWish').addEventListener('click', closeWish);
  wishOverlay.addEventListener('click', e => { if (e.target === wishOverlay) closeWish(); });

  // ===== SEARCH (Поиск) =====
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');
  const searchStatus = document.getElementById('searchStatus');
  const normalize = s => s.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
  // index built once from the product cards on the page
  const searchIndex = cards.map(card => {
    const p = getProduct(card);
    const category = card.querySelector('.cards_p')?.textContent.trim() || '';
    // both languages are searchable (e.g. "мужские" and "erkaklar")
    return { card, ...p, category, text: normalize(p.title + ' ' + category + ' ' + (UZ[category] || '')), digits: String(p.price) };
  });
  let searchHits = [];

  function runSearch() {
    const q = normalize(searchInput.value);
    if (!q) {
      searchHits = [];
      searchStatus.textContent = t('Введите название часов или цену');
    } else {
      const words = q.split(' ');
      const qDigits = q.replace(/\D/g, '');
      const isPrice = /^[\d\s]+$/.test(q) && qDigits.length >= 3;
      // every typed word must match the name/category; a numeric query matches the price
      searchHits = searchIndex.filter(x => words.every(w => x.text.includes(w)) || (isPrice && x.digits.includes(qDigits)));
      searchStatus.textContent = searchHits.length
        ? t('Найдено: {n}', { n: searchHits.length })
        : t('По запросу «{q}» ничего не найдено', { q: searchInput.value.trim() });
    }
    searchResults.innerHTML = searchHits.map((x, i) => `
      <button class="search-item" type="button" data-hit="${i}">
        <img src="${escapeHtml(x.image)}" alt="">
        <span class="search-item-info"><b>${escapeHtml(x.title)}</b><small>${escapeHtml(t(x.category))}</small></span>
        <span class="search-item-price">${money(x.price)}</span>
      </button>`).join('');
    searchResults.querySelectorAll('[data-hit]').forEach(btn => btn.onclick = () => goToProduct(searchHits[+btn.dataset.hit]));
  }

  // close search, scroll to the product card and highlight it briefly
  function goToProduct(hit) {
    closeSearch();
    hit.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    hit.card.classList.remove('search-highlight');
    void hit.card.offsetWidth;
    hit.card.classList.add('search-highlight');
    setTimeout(() => hit.card.classList.remove('search-highlight'), 2200);
  }

  function openSearch() {
    closeCart(); closeWish();
    searchOverlay.classList.add('active');
    searchOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cart-open');
    runSearch();
    setTimeout(() => searchInput.focus(), 50);
  }
  function closeSearch() {
    if (!searchOverlay.classList.contains('active')) return;
    searchOverlay.classList.remove('active');
    searchOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cart-open');
  }

  searchInput.addEventListener('input', runSearch);
  searchInput.addEventListener('keydown', e => { if (e.key === 'Enter' && searchHits.length) goToProduct(searchHits[0]); });
  document.getElementById('openSearch').addEventListener('click', openSearch);
  document.getElementById('closeSearch').addEventListener('click', closeSearch);
  searchOverlay.addEventListener('click', e => { if (e.target === searchOverlay) closeSearch(); });

  // ===== USER ACCOUNT (Личный кабинет) =====
  // Front-end only: the profile and order history live in this browser's localStorage.
  // There is no password/server, so this is a convenience profile, not secure authentication.
  const USER_KEY = 'totemboUser';
  const ORDERS_KEY = 'totemboOrders';
  const userOverlay = document.getElementById('userOverlay');
  const userBtn = document.getElementById('openUser');
  const loginForm = document.getElementById('loginForm');
  const userProfile = document.getElementById('userProfile');
  const userTitle = document.getElementById('userTitle');
  const onlyDigits = s => String(s).replace(/\D/g, '');
  let user = loadUser();

  function readJSON(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full/blocked */ }
  }
  function loadUser() {
    const u = readJSON(USER_KEY, null);
    return u && typeof u.name === 'string' && typeof u.phone === 'string' && u.name.trim()
      ? { name: u.name.trim(), phone: u.phone.trim() } : null;
  }
  function loadOrders() {
    const o = readJSON(ORDERS_KEY, []);
    return Array.isArray(o) ? o.filter(x => x && typeof x.date === 'string' && !isNaN(Date.parse(x.date))
      && typeof x.phone === 'string' && Array.isArray(x.items) && Number.isFinite(x.total)) : [];
  }
  function saveOrder(name, phone, items) {
    const orders = loadOrders();
    orders.unshift({
      date: new Date().toISOString(), name, phone,
      items: items.map(({ title, price, qty }) => ({ title, price, qty })),
      total: items.reduce((s, x) => s + x.price * x.qty, 0),
    });
    writeJSON(ORDERS_KEY, orders.slice(0, 50));
  }
  function prefillCheckout() {
    if (!user) return;
    const n = document.getElementById('customerName'), p = document.getElementById('customerPhone');
    if (!n.value) n.value = user.name;
    if (!p.value) p.value = user.phone;
  }

  function renderUser() {
    const icon = userBtn.querySelector('i');
    icon.classList.toggle('fas', !!user);
    icon.classList.toggle('far', !user);
    userBtn.setAttribute('aria-label', user ? t('Личный кабинет: {name}', { name: user.name }) : t('Войти'));
    if (!user) {
      userTitle.textContent = t('Вход');
      loginForm.style.display = '';
      userProfile.style.display = 'none';
      return;
    }
    userTitle.textContent = t('Личный кабинет');
    loginForm.style.display = 'none';
    userProfile.style.display = '';
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userPhone').textContent = user.phone;
    document.getElementById('userWishCount').textContent = wish.length;
    document.getElementById('userCartCount').textContent = cart.reduce((s, x) => s + x.qty, 0);
    const orders = loadOrders().filter(o => onlyDigits(o.phone) === onlyDigits(user.phone));
    const fmt = d => new Date(d).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    document.getElementById('userOrders').innerHTML = orders.length
      ? orders.map(o => `
        <div class="user-order">
          <div class="user-order-head"><b>${fmt(o.date)}</b><span>${money(o.total)}</span></div>
          <p>${o.items.map(i => `${escapeHtml(i.title)} × ${escapeHtml(i.qty)}`).join(', ')}</p>
        </div>`).join('')
      : `<p class="user-empty">${t('Заказов пока нет')}</p>`;
  }

  function openUser() {
    closeCart(); closeWish(); closeSearch();
    renderUser();
    userOverlay.classList.add('active');
    userOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cart-open');
    if (!user) setTimeout(() => document.getElementById('loginName').focus(), 50);
  }
  function closeUser() {
    if (!userOverlay.classList.contains('active')) return;
    userOverlay.classList.remove('active');
    userOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cart-open');
  }

  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    user = { name: document.getElementById('loginName').value.trim(), phone: document.getElementById('loginPhone').value.trim() };
    writeJSON(USER_KEY, user);
    loginForm.reset();
    renderUser();
  });
  document.getElementById('logoutBtn').addEventListener('click', () => {
    user = null;
    try { localStorage.removeItem(USER_KEY); } catch { /* ignore */ }
    renderUser();
  });
  document.getElementById('userWish').addEventListener('click', () => { closeUser(); openWish(); });
  document.getElementById('userCart').addEventListener('click', () => { closeUser(); openCart(); });
  userBtn.addEventListener('click', openUser);
  document.getElementById('closeUser').addEventListener('click', closeUser);
  userOverlay.addEventListener('click', e => { if (e.target === userOverlay) closeUser(); });

  // ===== LANGUAGE SWITCH =====
  // JS-rendered/user-provided areas are skipped here; they are re-rendered with t() instead
  const I18N_SKIP = '#cartItems, #wishItems, #searchResults, #searchStatus, #userOrders, #orderSuccess, #userTitle,'
    + ' #userName, #userPhone, #cartCount, #wishCount, #cartTotal, #userWishCount, #userCartCount, .header__nav-lang, .header-theme, script';
  const I18N_ATTRS = ['placeholder', 'aria-label', 'title'];
  const originalText = new WeakMap(); // text node → original Russian text
  const langBtn = document.querySelector('.header__nav-lang');

  function translatePage() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement.closest(I18N_SKIP) ? NodeFilter.FILTER_REJECT
        : n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP,
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!originalText.has(n)) originalText.set(n, n.nodeValue);
      const orig = originalText.get(n);
      const key = orig.replace(/\s+/g, ' ').trim();
      if (!UZ[key]) continue;
      n.nodeValue = lang === 'uz' ? orig.match(/^\s*/)[0] + UZ[key] + orig.match(/\s*$/)[0] : orig;
    }
    document.querySelectorAll(I18N_ATTRS.map(a => `[${a}]`).join(',')).forEach(el => {
      if (el.closest(I18N_SKIP)) return;
      I18N_ATTRS.forEach(a => {
        if (!el.hasAttribute(a)) return;
        const store = 'i18n' + a.replace('-', '');
        if (!(store in el.dataset)) el.dataset[store] = el.getAttribute(a);
        const orig = el.dataset[store];
        if (UZ[orig]) el.setAttribute(a, lang === 'uz' ? UZ[orig] : orig);
      });
    });
  }

  function applyLang() {
    document.documentElement.lang = lang;
    translatePage();
    langBtn.textContent = lang.toUpperCase();
    langBtn.setAttribute('aria-label', lang === 'ru' ? 'Переключить на узбекский язык' : 'Rus tiliga o‘tish');
    langBtn.title = lang === 'ru' ? 'O‘zbekcha' : 'Русский';
    render(); renderWish(); renderUser(); updateThemeButton();
  }

  langBtn.type = 'button';
  langBtn.addEventListener('click', () => {
    lang = lang === 'ru' ? 'uz' : 'ru';
    try { localStorage.setItem(LANG_KEY, lang); } catch { /* storage blocked */ }
    applyLang();
  });

  // ===== DAY / NIGHT THEME =====
  // The class is already set in <head> before first paint; this keeps button + storage in sync.
  const THEME_KEY = 'totemboTheme';
  const themeBtn = document.getElementById('themeToggle');
  const isDark = () => document.documentElement.classList.contains('dark');
  function updateThemeButton() {
    const dark = isDark();
    const icon = themeBtn.querySelector('i');
    icon.classList.toggle('fa-sun', dark);   // in night mode the button offers "day"
    icon.classList.toggle('fa-moon', !dark);
    themeBtn.setAttribute('aria-pressed', String(dark));
    const label = t(dark ? 'Светлая тема' : 'Тёмная тема');
    themeBtn.setAttribute('aria-label', label);
    themeBtn.title = label;
  }
  themeBtn.addEventListener('click', () => {
    const dark = !isDark();
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light'); } catch { /* storage blocked */ }
    updateThemeButton();
  });

  applyLang(); // also performs the initial render of cart, wishlist, account and theme button
});
