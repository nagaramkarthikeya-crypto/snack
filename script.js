// ============================================================
//  GREENBOWL CANTEEN — script.js
//  Full app logic: Menu, Cart, Favourites, Order Tracking
// ============================================================

/* ─── MENU DATA ─── */
const MENU = [
  // ROLLS
  {id:1,name:"Paneer Roll",cat:"rolls",emoji:"🌯",price:80,desc:"Soft paneer in rumali roti",badge:"🔥 Hot",featured:true},
  {id:2,name:"Gobi Roll",cat:"rolls",emoji:"🌯",price:65,desc:"Crispy cauliflower roll",badge:"",featured:true},
  {id:3,name:"Chicken Roll",cat:"rolls",emoji:"🌯",price:90,desc:"Spicy chicken tikka roll",badge:"⭐ Best",featured:false},
  {id:4,name:"Egg Roll",cat:"rolls",emoji:"🌯",price:55,desc:"Classic street-style egg roll",badge:"",featured:false},
  {id:5,name:"Veg Kathi Roll",cat:"rolls",emoji:"🌯",price:60,desc:"Mixed veggies + chutney",badge:"",featured:false},
  // MOMOS
  {id:6,name:"Veg Momos",cat:"momos",emoji:"🥟",price:70,desc:"Steamed with spicy chutney",badge:"🔥 Hot",featured:true},
  {id:7,name:"Paneer Momos",cat:"momos",emoji:"🥟",price:85,desc:"Cheese-stuffed steamed momos",badge:"⭐ New",featured:false},
  {id:8,name:"Chicken Momos",cat:"momos",emoji:"🥟",price:95,desc:"Juicy chicken dumplings",badge:"",featured:false},
  {id:9,name:"Fried Momos",cat:"momos",emoji:"🥟",price:80,desc:"Crispy fried with garlic sauce",badge:"🔥",featured:true},
  // FRIES
  {id:10,name:"Masala Fries",cat:"fries",emoji:"🍟",price:50,desc:"Crispy + spicy seasoning",badge:"🔥 Fav",featured:true},
  {id:11,name:"Cheesy Fries",cat:"fries",emoji:"🍟",price:70,desc:"Loaded with cheese sauce",badge:"",featured:false},
  {id:12,name:"Peri Peri Fries",cat:"fries",emoji:"🍟",price:60,desc:"Smoky peri peri flavor",badge:"⭐",featured:false},
  // PIZZA
  {id:13,name:"Margherita",cat:"pizza",emoji:"🍕",price:130,desc:"Classic tomato + mozzarella",badge:"",featured:true},
  {id:14,name:"Paneer Tikka Pizza",cat:"pizza",emoji:"🍕",price:160,desc:"Spicy paneer on crispy base",badge:"🔥",featured:false},
  {id:15,name:"Chicken BBQ Pizza",cat:"pizza",emoji:"🍕",price:180,desc:"BBQ chicken + capsicum",badge:"⭐ Best",featured:true},
  // DRINKS / MOJITOS
  {id:16,name:"Mint Mojito",cat:"drinks",emoji:"🍹",price:60,desc:"Fresh mint + lime soda",badge:"🌿 Fresh",featured:true},
  {id:17,name:"Watermelon Mojito",cat:"drinks",emoji:"🍹",price:65,desc:"Cool watermelon slush",badge:"",featured:false},
  {id:18,name:"Mango Lassi",cat:"drinks",emoji:"🥤",price:50,desc:"Fresh Alphonso mango",badge:"⭐",featured:true},
  {id:19,name:"Cold Coffee",cat:"drinks",emoji:"☕",price:55,desc:"Creamy iced coffee",badge:"",featured:false},
  // NON-VEG ROLLS
  {id:20,name:"Chicken Tikka Roll",cat:"nonveg",emoji:"🍗",price:95,desc:"Grilled chicken + mint chutney",badge:"🔥",featured:true},
  {id:21,name:"Mutton Seekh Roll",cat:"nonveg",emoji:"🍖",price:110,desc:"Juicy seekh kebab roll",badge:"⭐ Special",featured:false},
  {id:22,name:"Fish Fry Roll",cat:"nonveg",emoji:"🐟",price:100,desc:"Crispy fish with tartar sauce",badge:"",featured:false},
];

/* ─── STATE ─── */
let cart = {};         // {id: qty}
let favourites = new Set();
let currentScreen = 'home';
let orderTimerInterval = null;
let orderStage = 0;    // 0=waiting 1=preparing 2=ready 3=collect 4=scanner 5=done
let orderSecondsLeft = 0;
let totalOrderTime = 0;
let orderId = '';
let userData = {};

/* ─── INIT ─── */
window.addEventListener('DOMContentLoaded', () => {
  loadUser();
  buildFeatured();
  buildPopular();
  updateClock();
  setInterval(updateClock, 30000);
});

function loadUser() {
  const raw = localStorage.getItem('gb_user');
  if (raw) {
    userData = JSON.parse(raw);
    document.getElementById('nickDisplay').textContent = userData.nick || userData.name || 'Foodie';
    document.getElementById('profName').textContent = userData.name || 'Guest';
    document.getElementById('profNick').textContent = userData.nick ? `@${userData.nick}` : '';
    document.getElementById('profRoll').textContent = userData.roll ? `Roll No: ${userData.roll}` : '';
    updateGreeting();
  }
  const savedCart = localStorage.getItem('gb_cart');
  if (savedCart) { cart = JSON.parse(savedCart); updateCartUI(); }
  const savedFavs = localStorage.getItem('gb_favs');
  if (savedFavs) { favourites = new Set(JSON.parse(savedFavs)); }
}

function saveCart() { localStorage.setItem('gb_cart', JSON.stringify(cart)); }
function saveFavs() { localStorage.setItem('gb_favs', JSON.stringify([...favourites])); }

function updateGreeting() {
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning ☀️' : h < 17 ? 'Good afternoon 🌤️' : 'Good evening 🌙';
  document.getElementById('timeGreet').textContent = greet;
}

function updateClock() {
  const n = new Date();
  const el = document.getElementById('clk');
  if (el) el.textContent = String(n.getHours()).padStart(2,'0') + ':' + String(n.getMinutes()).padStart(2,'0');
}

/* ─── SCREEN TRANSITIONS ─── */
function go(id) {
  const cur = document.getElementById(currentScreen);
  if (cur) { cur.classList.remove('active'); cur.classList.add('exit'); setTimeout(() => cur.classList.remove('exit'), 400); }
  currentScreen = id;
  const next = document.getElementById(id);
  if (next) { setTimeout(() => { next.classList.add('active'); next.classList.remove('exit'); }, 50); }
  if (id === 'cart') renderCart();
  if (id === 'favs') renderFavs();
  if (id === 'payment') renderPayment();
  if (id === 'profile') renderProfile();
}

/* ─── BUILD MENU ─── */
function buildFeatured() {
  const featured = MENU.filter(i => i.featured);
  const row = document.getElementById('featuredRow');
  row.innerHTML = featured.map(item => fcardHTML(item)).join('');
}

function buildPopular(filter = 'all') {
  const items = filter === 'all' ? MENU : MENU.filter(i => i.cat === filter);
  const grid = document.getElementById('popGrid');
  grid.innerHTML = items.map(item => pcardHTML(item)).join('');
  const featRow = document.getElementById('featuredRow');
  const featItems = items.filter(i => i.featured).length ? items.filter(i => i.featured) : items.slice(0, 4);
  featRow.innerHTML = featItems.map(item => fcardHTML(item)).join('');
}

function fcardHTML(item) {
  const inFav = favourites.has(item.id);
  const qty = cart[item.id] || 0;
  return `<div class="fcard" data-id="${item.id}">
    ${item.badge ? `<div class="fcard-badge">${item.badge}</div>` : ''}
    <span class="fcard-em">${item.emoji}</span>
    <h4>${item.name}</h4>
    <p>${item.desc}</p>
    <div class="fcard-ft">
      <span class="fcard-price">₹${item.price}</span>
      <div style="display:flex;gap:4px;align-items:center">
        <button class="fav-btn ${inFav ? 'loved' : ''}" onclick="toggleFav(${item.id},this)" title="Favourite">${inFav ? '❤️' : '🤍'}</button>
        <button class="fadd" id="fadd-${item.id}" onclick="addToCart(${item.id},this)">${qty > 0 ? qty : '+'}</button>
      </div>
    </div>
  </div>`;
}

function pcardHTML(item) {
  const inFav = favourites.has(item.id);
  return `<div class="pcard" data-id="${item.id}" onclick="addToCart(${item.id},null)">
    <button class="fav-btn ${inFav ? 'loved' : ''}" style="position:absolute;top:8px;right:8px" onclick="event.stopPropagation();toggleFav(${item.id},this)">${inFav ? '❤️' : '🤍'}</button>
    <span class="pcard-em">${item.emoji}</span>
    <h4>${item.name}</h4>
    <div class="pcard-row">
      <span class="pcard-price">₹${item.price}</span>
      <span class="pcard-rat">⭐ ${(4.3 + Math.random()*.6).toFixed(1)}</span>
    </div>
  </div>`;
}

/* ─── FILTER ─── */
function filterCat(el) {
  document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('on'));
  el.classList.add('on');
  const cat = el.dataset.cat;
  buildPopular(cat);
}

/* ─── SEARCH ─── */
function doSearch(q) {
  if (!q.trim()) { buildPopular('all'); return; }
  const results = MENU.filter(i => i.name.toLowerCase().includes(q.toLowerCase()) || i.desc.toLowerCase().includes(q.toLowerCase()) || i.cat.includes(q.toLowerCase()));
  const grid = document.getElementById('popGrid');
  const featRow = document.getElementById('featuredRow');
  featRow.innerHTML = results.slice(0,3).map(i => fcardHTML(i)).join('');
  grid.innerHTML = results.map(i => pcardHTML(i)).join('');
  if (!results.length) grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--grey3)">🔍 No results found</div>`;
}

/* ─── CART ─── */
function addToCart(id, btn) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  updateCartUI();

  // Animate fly to cart
  if (btn) {
    const item = MENU.find(i => i.id === id);
    flyEmoji(item.emoji, btn);
    btn.textContent = cart[id];
    btn.style.background = 'var(--orange)';
    setTimeout(() => { btn.style.background = 'var(--g1)'; }, 800);
  }
  const item = MENU.find(i => i.id === id);
  showToast(`${item.emoji} ${item.name} added!`);
  rippleOnBtn(btn || document.querySelector(`#fadd-${id}`));
}

function flyEmoji(em, fromEl) {
  const fly = document.createElement('div');
  fly.className = 'fly-em';
  fly.textContent = em;
  const rect = fromEl.getBoundingClientRect();
  const phoneRect = document.getElementById('phone').getBoundingClientRect();
  fly.style.left = (rect.left - phoneRect.left) + 'px';
  fly.style.top = (rect.top - phoneRect.top) + 'px';
  document.getElementById('phone').appendChild(fly);
  fly.addEventListener('animationend', () => fly.remove());
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id] += delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  updateCartUI();
  renderCart();
}

function updateCartUI() {
  const total = Object.values(cart).reduce((a, b) => a + b, 0);
  const badge = document.getElementById('cartBadge');
  const navBadge = document.getElementById('cartNavBadge');
  if (total > 0) {
    badge.style.display = 'flex'; badge.textContent = total;
    navBadge.style.display = 'flex'; navBadge.textContent = total;
  } else {
    badge.style.display = 'none';
    navBadge.style.display = 'none';
  }
}

function renderCart() {
  const keys = Object.keys(cart);
  const emptyEl = document.getElementById('cartEmpty');
  const itemsEl = document.getElementById('cartItems');
  const summaryEl = document.getElementById('cartSummary');

  if (!keys.length) {
    emptyEl.style.display = 'flex';
    itemsEl.innerHTML = '';
    summaryEl.style.display = 'none';
    return;
  }

  emptyEl.style.display = 'none';
  summaryEl.style.display = 'block';

  let subtotal = 0;
  itemsEl.innerHTML = keys.map(id => {
    const item = MENU.find(i => i.id == id);
    if (!item) return '';
    const lineTotal = item.price * cart[id];
    subtotal += lineTotal;
    return `<div class="cart-item">
      <div class="ci-em">${item.emoji}</div>
      <div class="ci-info"><h4>${item.name}</h4><p>${item.desc}</p></div>
      <div class="ci-right">
        <span class="ci-price">₹${lineTotal}</span>
        <div class="qty-row">
          <button class="qty-btn" onclick="changeQty(${id},-1)">−</button>
          <span class="qty-num">${cart[id]}</span>
          <button class="qty-btn" onclick="changeQty(${id},1)">+</button>
        </div>
      </div>
    </div>`;
  }).join('');

  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;
  document.getElementById('sumItems').textContent = '₹' + subtotal;
  document.getElementById('sumTax').textContent = '₹' + tax;
  document.getElementById('sumTotal').textContent = '₹' + total;
}

/* ─── PAYMENT ─── */
function renderPayment() {
  const keys = Object.keys(cart);
  let subtotal = 0;
  const tags = keys.map(id => {
    const item = MENU.find(i => i.id == id);
    if (!item) return '';
    subtotal += item.price * cart[id];
    return `<span class="pay-item-tag">${item.emoji} ${item.name} ×${cart[id]}</span>`;
  }).join('');
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;
  document.getElementById('payOrderItems').innerHTML = tags;
  document.getElementById('payTotal').textContent = '₹' + total;
}

function selectPay(el) {
  document.querySelectorAll('.pm-opt').forEach(o => { o.classList.remove('selected'); o.querySelector('.pm-check').textContent = ''; });
  el.classList.add('selected');
  el.querySelector('.pm-check').textContent = '✓';
}

function placeOrder() {
  const keys = Object.keys(cart);
  if (!keys.length) { showToast('Cart is empty!'); return; }

  // Calculate time: 5 mins per item type
  const itemCount = keys.length;
  totalOrderTime = itemCount * 5 * 60; // seconds
  orderSecondsLeft = totalOrderTime;
  orderId = '#GBW-' + (2000 + Math.floor(Math.random() * 999));
  orderStage = 0;

  // Update profile stats
  userData.orders = (userData.orders || 0) + 1;
  const subtotal = keys.reduce((a, id) => { const item = MENU.find(i => i.id == id); return a + (item ? item.price * cart[id] : 0); }, 0);
  userData.spent = (userData.spent || 0) + Math.round(subtotal * 1.05);
  userData.points = (userData.points || 0) + Math.floor(subtotal / 10);
  localStorage.setItem('gb_user', JSON.stringify(userData));

  // Clear cart
  cart = {};
  saveCart();
  updateCartUI();

  go('orderstatus');
  startOrderTimer();
}

/* ─── ORDER STATUS TIMER ─── */
function startOrderTimer() {
  clearInterval(orderTimerInterval);
  orderStage = 0;
  renderOrderStatus();

  orderTimerInterval = setInterval(() => {
    orderSecondsLeft--;
    const progress = 1 - (orderSecondsLeft / totalOrderTime);

    // Stage transitions based on progress
    if (progress < 0.1 && orderStage !== 0) { orderStage = 0; renderOrderStatus(); }
    else if (progress >= 0.1 && progress < 0.6 && orderStage !== 1) { orderStage = 1; renderOrderStatus(); }
    else if (progress >= 0.6 && progress < 0.95 && orderStage !== 2) { orderStage = 2; renderOrderStatus(); }
    else if (progress >= 0.95 && orderStage !== 3) {
      orderSecondsLeft = 0;
      orderStage = 3;
      clearInterval(orderTimerInterval);
      renderOrderStatus();
    }

    // Update timer display
    const timerEl = document.getElementById('osTimerVal');
    const fillEl = document.getElementById('osProgressFill');
    if (timerEl) timerEl.textContent = formatTime(orderSecondsLeft);
    if (fillEl) fillEl.style.width = Math.min(progress * 100, 95) + '%';

  }, 1000);
}

function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function renderOrderStatus() {
  const body = document.getElementById('osBody');
  const stages = [
    { emoji: '⏳', title: 'Order Received!', msg: 'Nobody has started yet… hold tight! A chef is on the way 🧑‍🍳', stageClass: 'os-stage-waiting', timerLabel: 'Time until ready', progressPct: 5 },
    { emoji: '👨‍🍳', title: 'Preparing Now!', msg: 'Your chef is cooking with full energy! Smells amazing already 🔥', stageClass: 'os-stage-preparing', timerLabel: 'Estimated time left', progressPct: 40 },
    { emoji: '🎉', title: 'Almost Ready!', msg: 'Your order is being packed up. Just a few more moments… 📦', stageClass: 'os-stage-ready', timerLabel: 'Ready in', progressPct: 85 },
    { emoji: '✅', title: 'Order Ready!', msg: 'Your order is READY! Come collect it now! 🏃', stageClass: 'os-stage-collect', timerLabel: '', progressPct: 100 },
  ];

  const s = stages[orderStage];
  const progress = s.progressPct;

  const stepsHTML = `
    <div class="os-steps">
      <div class="os-step">
        <div class="os-step-ic ${orderStage >= 0 ? (orderStage > 0 ? 'done' : 'cur') : ''}">📋</div>
        <span class="os-step-lb ${orderStage >= 0 ? (orderStage > 0 ? 'done' : 'cur') : ''}">Placed</span>
      </div>
      <div class="os-step">
        <div class="os-step-ic ${orderStage >= 1 ? (orderStage > 1 ? 'done' : 'cur') : ''}">🍳</div>
        <span class="os-step-lb ${orderStage >= 1 ? (orderStage > 1 ? 'done' : 'cur') : ''}">Preparing</span>
      </div>
      <div class="os-step">
        <div class="os-step-ic ${orderStage >= 2 ? (orderStage > 2 ? 'done' : 'cur') : ''}">📦</div>
        <span class="os-step-lb ${orderStage >= 2 ? (orderStage > 2 ? 'done' : 'cur') : ''}">Packing</span>
      </div>
      <div class="os-step">
        <div class="os-step-ic ${orderStage >= 3 ? 'done' : ''}">✅</div>
        <span class="os-step-lb ${orderStage >= 3 ? 'done' : ''}">Ready!</span>
      </div>
    </div>`;

  const timerHTML = orderStage < 3 ? `
    <div class="os-timer">
      <p>${s.timerLabel}</p>
      <h2 id="osTimerVal">${formatTime(orderSecondsLeft)}</h2>
      <small>Order ${orderId}</small>
    </div>
    <div class="os-progress"><div class="os-progress-fill" id="osProgressFill" style="width:${progress}%"></div></div>` : '';

  const collectHTML = orderStage === 3 ? `
    <div class="collect-modal">
      <h3>🎉 Are you collecting your order?</h3>
      <p>Please confirm so the admin can hand it over at the counter.</p>
      <div class="collect-btns">
        <button class="btn-yes" onclick="collectYes()">✅ Yes, I'm here!</button>
        <button class="btn-no" onclick="collectNo()">⏳ Not yet</button>
      </div>
    </div>` : '';

  body.innerHTML = `
    <div class="os-anim ${s.stageClass}">
      <div class="os-ring"></div>
      <div class="os-ring os-ring2"></div>
      <span class="os-emoji">${s.emoji}</span>
    </div>
    <div class="os-title">${s.title}</div>
    <div class="os-msg">${s.msg}</div>
    ${timerHTML}
    ${stepsHTML}
    ${collectHTML}`;
}

function collectYes() {
  // Show scanner
  const body = document.getElementById('osBody');
  body.innerHTML = `
    <div class="os-anim os-stage-collect">
      <div class="os-ring"></div>
      <span class="os-emoji">📱</span>
    </div>
    <div class="os-title">Scan to Collect</div>
    <div class="os-msg">Show this scanner to the admin at the counter</div>
    <div class="scanner-box">
      <div class="scanner-corner sc-tl"></div>
      <div class="scanner-corner sc-tr"></div>
      <div class="scanner-corner sc-bl"></div>
      <div class="scanner-corner sc-br"></div>
      <div class="scanner-line"></div>
      <span class="scanner-em">📷</span>
      <div class="scanner-txt">Waiting for admin scan…</div>
    </div>`;

  // Simulate admin scan after 3 seconds
  setTimeout(() => {
    orderStage = 4;
    showSuccessCollect();
  }, 3500);
}

function collectNo() {
  showToast('No worries! We\'ll keep your order ready 😊');
  orderStage = 3;
  renderOrderStatus();
}

function showSuccessCollect() {
  const body = document.getElementById('osBody');
  body.innerHTML = `
    <div class="success-anim">
      <div class="success-circle">🎊</div>
      <h2>Enjoy your meal!</h2>
      <p>Order ${orderId} collected successfully. Bon Appétit! 🌿</p>
      <button class="pay-btn" style="margin-top:1rem;width:100%" onclick="go('home')">🏠 Back to Home</button>
    </div>`;
}

/* ─── FAVOURITES ─── */
function toggleFav(id, btn) {
  if (favourites.has(id)) {
    favourites.delete(id);
    btn.textContent = '🤍';
    btn.classList.remove('loved');
    showToast('Removed from favourites');
  } else {
    favourites.add(id);
    btn.textContent = '❤️';
    btn.classList.add('loved');
    const item = MENU.find(i => i.id === id);
    showToast(`${item.name} added to favourites ❤️`);
  }
  saveFavs();
  // Update all matching buttons
  document.querySelectorAll(`[data-id="${id}"] .fav-btn`).forEach(b => {
    b.textContent = favourites.has(id) ? '❤️' : '🤍';
  });
}

function renderFavs() {
  const listEl = document.getElementById('favList');
  const emptyEl = document.getElementById('favEmpty');
  if (!favourites.size) {
    emptyEl.style.display = 'flex';
    listEl.innerHTML = '';
    return;
  }
  emptyEl.style.display = 'none';
  let i = 0;
  listEl.innerHTML = [...favourites].map(id => {
    const item = MENU.find(it => it.id === id);
    if (!item) return '';
    i++;
    return `<div class="fav-item" style="animation-delay:${i * 0.07}s">
      <div class="fav-item-em">${item.emoji}</div>
      <div class="fav-item-info"><h4>${item.name}</h4><p>${item.desc}</p></div>
      <span class="fav-item-price">₹${item.price}</span>
      <button class="fadd" onclick="addToCart(${item.id},this)" style="margin-right:6px">+</button>
      <button class="fav-remove" onclick="toggleFav(${item.id},this.previousElementSibling.previousElementSibling)">🗑️</button>
    </div>`;
  }).join('');
}

/* ─── PROFILE ─── */
function renderProfile() {
  document.getElementById('profName').textContent = userData.name || 'Guest User';
  document.getElementById('profNick').textContent = userData.nick ? `@${userData.nick}` : '';
  document.getElementById('profRoll').textContent = userData.roll ? `Roll No: ${userData.roll}` : '';
  document.getElementById('profOrders').textContent = userData.orders || 0;
  document.getElementById('profSpent').textContent = '₹' + (userData.spent || 0);
  document.getElementById('profPoints').textContent = userData.points || 0;
}

function logout() {
  if (confirm('Logout from GreenBowl?')) {
    window.location.href = 'index.html';
  }
}

function confirmDeleteAccount() {
  if (confirm('⚠️ Delete your account? This cannot be undone.')) {
    localStorage.clear();
    window.location.href = 'index.html';
  }
}

/* ─── TOAST ─── */
let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toastEl');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ─── RIPPLE ─── */
function rippleOnBtn(el) {
  if (!el) return;
  const r = document.createElement('span');
  r.className = 'ripple';
  r.style.cssText = 'width:50px;height:50px;left:-12px;top:-12px;';
  el.style.position = 'relative';
  el.style.overflow = 'hidden';
  el.appendChild(r);
  r.addEventListener('animationend', () => r.remove());
}