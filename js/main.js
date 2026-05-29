/* ChrisKay Digital – Shared JS */
'use strict';

/* ---- Hamburger Menu ---- */
const hamburger = document.querySelector('.hamburger');
const navLinks  = document.querySelector('.navbar__links');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
    }
  });
}

/* ---- Active Nav Link ---- */
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.navbar__links a').forEach(link => {
  const href = link.getAttribute('href').split('/').pop();
  if (href === currentPage) link.classList.add('active');
});

/* ---- Cart counter (localStorage) ---- */
function getCart() {
  try { return JSON.parse(localStorage.getItem('tm_cart') || '[]'); } catch { return []; }
}
function saveCart(cart) {
  try { localStorage.setItem('tm_cart', JSON.stringify(cart)); } catch {}
}
function updateBadge() {
  const badge = document.getElementById('cart-badge');
  if (!badge) return;
  const count = getCart().reduce((s, i) => s + (i.qty||1), 0);
  badge.textContent = count;
  badge.style.display = count ? 'flex' : 'none';
}
updateBadge();

function addToCart(id, name, price, img) {
  const cart = getCart();
  const existing = cart.find(i => i.id === id);
  if (existing) { existing.qty = (existing.qty||1) + 1; }
  else { cart.push({ id, name, price, img, qty: 1 }); }
  saveCart(cart);
  updateBadge();
  showToast(`${name} added to cart!`);
}
window.addToCart = addToCart;

/* ---- Toast ---- */
function showToast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role','status'); t.setAttribute('aria-live','polite'); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}
window.showToast = showToast;

/* ---- On-page text search ---- */
function initPageSearch(inputId, btnId, scopeSelector) {
  const input = document.getElementById(inputId);
  const btn   = document.getElementById(btnId);
  const scope = document.querySelector(scopeSelector || '#search-scope');
  if (!input || !scope) return;

  function doSearch() {
    // Remove previous highlights
    scope.querySelectorAll('.highlight-match').forEach(el => {
      el.outerHTML = el.textContent;
    });
    const query = input.value.trim();
    if (!query) return;
    const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    function walk(node) {
      if (node.nodeType === 3) {
        const txt = node.textContent;
        if (re.test(txt)) {
          const span = document.createElement('span');
          span.innerHTML = txt.replace(re, '<mark class="highlight-match">$1</mark>');
          node.parentNode.replaceChild(span, node);
        }
      } else if (node.nodeType === 1 && !['SCRIPT','STYLE','MARK','INPUT','BUTTON'].includes(node.tagName)) {
        Array.from(node.childNodes).forEach(walk);
      }
    }
    walk(scope);
    const first = scope.querySelector('.highlight-match');
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  btn.addEventListener('click', doSearch);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });
}
window.initPageSearch = initPageSearch;

/* ---- Quantity controls ---- */
document.addEventListener('click', (e) => {
  if (e.target.matches('.qty-btn[data-dir]')) {
    const dir = e.target.dataset.dir;
    const el  = e.target.parentElement.querySelector('.qty-val');
    let val = parseInt(el.textContent);
    if (dir === '+') val++;
    else if (dir === '-' && val > 1) val--;
    el.textContent = val;
  }
});
