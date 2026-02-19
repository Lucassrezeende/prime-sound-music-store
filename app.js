// ===== Util =====
const formatBRL = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const CART_KEY = "primeSoundCart_v1";
const CHECKOUT_KEY = "primeSoundCheckout_v1";

const loadJSON = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const saveJSON = (key, value) => localStorage.setItem(key, JSON.stringify(value));

// ===== State =====
let cart = loadJSON(CART_KEY, []);
let checkoutSession = loadJSON(CHECKOUT_KEY, {
  user: null,
  address: null,
  payment: null,
});

// ===== Elements (Cart) =====
const cartCount = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const closeCartBtn = document.getElementById("closeCart");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartEmptyEl = document.getElementById("cartEmpty");
const checkoutBtn = document.getElementById("checkoutBtn");
const toastEl = document.getElementById("toast");
const openCartBtn = document.querySelector(".btn-cart");

// ===== Elements (Checkout) =====
const checkoutOverlay = document.getElementById("checkoutOverlay");
const checkoutModal = document.getElementById("checkoutModal");
const closeCheckoutBtn = document.getElementById("closeCheckout");
const checkoutSubtitle = document.getElementById("checkoutSubtitle");

const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");
const step3 = document.getElementById("step3");
const successView = document.getElementById("checkoutSuccess");

const err1 = document.getElementById("err1");
const err2 = document.getElementById("err2");
const err3 = document.getElementById("err3");

const cancelCheckout1 = document.getElementById("cancelCheckout1");
const backTo1 = document.getElementById("backTo1");
const backTo2 = document.getElementById("backTo2");
const closeSuccess = document.getElementById("closeSuccess");

const paymentMethod = step3?.querySelector('select[name="paymentMethod"]');
const cardFields = document.getElementById("cardFields");

const summaryItems = document.getElementById("summaryItems");
const summarySubtotal = document.getElementById("summarySubtotal");
const summaryShipping = document.getElementById("summaryShipping");
const summaryTotal = document.getElementById("summaryTotal");

// ===== Toast =====
let toastTimer = null;
function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastEl.hidden = true), 1800);
}

// ===== Drawer controls =====
function openCart() {
  cartDrawer.hidden = false;
  overlay.hidden = false;
  closeCartBtn?.focus();
  renderCart();
}
function closeCart() {
  cartDrawer.hidden = true;
  overlay.hidden = true;
  openCartBtn?.focus();
}
openCartBtn?.addEventListener("click", openCart);
closeCartBtn?.addEventListener("click", closeCart);
overlay?.addEventListener("click", closeCart);

// ===== Cart ops =====
function cartItemCount() {
  return cart.reduce((acc, item) => acc + item.qty, 0);
}
function cartTotal() {
  return cart.reduce((acc, item) => acc + item.price * item.qty, 0);
}
function saveCart() {
  saveJSON(CART_KEY, cart);
}
function updateBadge() {
  const count = cartItemCount();
  if (cartCount) {
    cartCount.textContent = String(count);
    cartCount.setAttribute("aria-label", `Itens no carrinho: ${count}`);
  }
}
function addToCart({ id, name, price }) {
  const existing = cart.find((i) => i.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id, name, price, qty: 1 });

  saveCart();
  updateBadge();
  renderCart();
  showToast("Produto adicionado ao carrinho.");
}
function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);

  saveCart();
  updateBadge();
  renderCart();
}
function removeItem(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  updateBadge();
  renderCart();
  showToast("Item removido do carrinho.");
}

// ===== Render cart =====
function renderCart() {
  if (!cartItemsEl || !cartTotalEl || !cartEmptyEl || !checkoutBtn) return;

  cartItemsEl.innerHTML = "";
  const empty = cart.length === 0;
  cartEmptyEl.hidden = !empty;
  checkoutBtn.disabled = empty;

  cart.forEach((item) => {
    const li = document.createElement("li");
    li.className = "cart-item";

    li.innerHTML = `
      <div class="cart-item-top">
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">${formatBRL(item.price)}</div>
        </div>
        <button class="remove" type="button" aria-label="Remover ${item.name}">Remover</button>
      </div>

      <div class="cart-item-actions">
        <div class="qty" aria-label="Quantidade de ${item.name}">
          <button type="button" class="dec" aria-label="Diminuir quantidade">−</button>
          <span class="qty-value" aria-label="Quantidade atual">${item.qty}</span>
          <button type="button" class="inc" aria-label="Aumentar quantidade">+</button>
        </div>
        <div><strong>${formatBRL(item.price * item.qty)}</strong></div>
      </div>
    `;

    li.querySelector(".inc").addEventListener("click", () => changeQty(item.id, +1));
    li.querySelector(".dec").addEventListener("click", () => changeQty(item.id, -1));
    li.querySelector(".remove").addEventListener("click", () => removeItem(item.id));

    cartItemsEl.appendChild(li);
  });

  cartTotalEl.textContent = formatBRL(cartTotal());
}

// ===== Checkout controls =====
let activeStep = 1;

function setStep(step) {
  activeStep = step;

  // Views
  step1.hidden = step !== 1;
  step2.hidden = step !== 2;
  step3.hidden = step !== 3;
  successView.hidden = true;

  // Errors
  err1.hidden = true;
  err2.hidden = true;
  err3.hidden = true;

  // Progress
  document.querySelectorAll(".checkout-steps .step").forEach((el) => {
    const s = Number(el.getAttribute("data-step"));
    el.classList.toggle("active", s === step);
  });

  if (checkoutSubtitle) {
    const label = step === 1 ? "Cadastro" : step === 2 ? "Endereço" : "Pagamento";
    checkoutSubtitle.textContent = `Etapa ${step} de 3 — ${label}`;
  }
}

function openCheckout() {
  if (cart.length === 0) {
    showToast("Seu carrinho está vazio.");
    return;
  }

  // Fecha o drawer do carrinho e abre o checkout
  closeCart();

  checkoutModal.hidden = false;
  checkoutOverlay.hidden = false;
  setStep(1);

  // Pré-preenche se tiver sessão
  hydrateFormsFromSession();

  closeCheckoutBtn?.focus();

  updateSummary(); // já deixa resumo certo para o step 3
}

function closeCheckout() {
  checkoutModal.hidden = true;
  checkoutOverlay.hidden = true;
  openCartBtn?.focus();
}

checkoutBtn?.addEventListener("click", openCheckout);
checkoutOverlay?.addEventListener("click", closeCheckout);
closeCheckoutBtn?.addEventListener("click", closeCheckout);
cancelCheckout1?.addEventListener("click", closeCheckout);
closeSuccess?.addEventListener("click", closeCheckout);

document.addEventListener("keydown", (e) => {
  const cartOpen = cartDrawer && !cartDrawer.hidden;
  const checkoutOpen = checkoutModal && !checkoutModal.hidden;

  if (e.key === "Escape") {
    if (checkoutOpen) closeCheckout();
    else if (cartOpen) closeCart();
  }
});

// ===== Validation helpers =====
function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());
}
function onlyDigits(v) {
  return String(v || "").replace(/\D/g, "");
}
function requiredText(v, min = 2) {
  return String(v || "").trim().length >= min;
}

// ===== Session persistence =====
function saveSession() {
  saveJSON(CHECKOUT_KEY, checkoutSession);
}

function hydrateFormsFromSession() {
  // Step 1
  if (checkoutSession.user) {
    step1.fullName.value = checkoutSession.user.fullName || "";
    step1.cpf.value = checkoutSession.user.cpf || "";
    step1.email.value = checkoutSession.user.email || "";
    step1.phone.value = checkoutSession.user.phone || "";
    step1.agree.checked = true;
  }

  // Step 2
  if (checkoutSession.address) {
    step2.cep.value = checkoutSession.address.cep || "";
    step2.city.value = checkoutSession.address.city || "";
    step2.state.value = checkoutSession.address.state || "";
    step2.district.value = checkoutSession.address.district || "";
    step2.street.value = checkoutSession.address.street || "";
    step2.number.value = checkoutSession.address.number || "";
    step2.complement.value = checkoutSession.address.complement || "";
  }

  // Step 3
  if (checkoutSession.payment) {
    paymentMethod.value = checkoutSession.payment.method || "";
    toggleCardFields(paymentMethod.value === "card");

    if (checkoutSession.payment.card) {
      step3.cardName.value = checkoutSession.payment.card.cardName || "";
      step3.cardLast4.value = checkoutSession.payment.card.cardLast4 || "";
      step3.cardExp.value = checkoutSession.payment.card.cardExp || "";
      step3.cardCvv.value = checkoutSession.payment.card.cardCvv || "";
      step3.fakeDataConfirm.checked = true;
    }
  }
}

// ===== Payment UI =====
function toggleCardFields(show) {
  cardFields.hidden = !show;
}
paymentMethod?.addEventListener("change", (e) => {
  toggleCardFields(e.target.value === "card");
});

// ===== Summary (shipping demo) =====
function calcShipping(subtotal) {
  // Frete demo: grátis acima de 200, senão 25
  return subtotal >= 200 ? 0 : 25;
}
function updateSummary() {
  const items = cartItemCount();
  const subtotal = cartTotal();
  const shipping = calcShipping(subtotal);
  const total = subtotal + shipping;

  summaryItems.textContent = String(items);
  summarySubtotal.textContent = formatBRL(subtotal);
  summaryShipping.textContent = formatBRL(shipping);
  summaryTotal.textContent = formatBRL(total);
}

// ===== Step events =====
backTo1?.addEventListener("click", () => setStep(1));
backTo2?.addEventListener("click", () => setStep(2));

step1?.addEventListener("submit", (e) => {
  e.preventDefault();
  err1.hidden = true;

  const fullName = step1.fullName.value;
  const cpf = step1.cpf.value;
  const email = step1.email.value;
  const phone = step1.phone.value;
  const agree = step1.agree.checked;

  const ok =
    requiredText(fullName, 3) &&
    onlyDigits(cpf).length === 11 &&
    isEmail(email) &&
    onlyDigits(phone).length >= 10 &&
    agree;

  if (!ok) {
    err1.hidden = false;
    return;
  }

  checkoutSession.user = {
    fullName: fullName.trim(),
    cpf: cpf.trim(),
    email: email.trim(),
    phone: phone.trim(),
  };
  saveSession();
  setStep(2);
});

step2?.addEventListener("submit", (e) => {
  e.preventDefault();
  err2.hidden = true;

  const cep = step2.cep.value;
  const city = step2.city.value;
  const state = step2.state.value;
  const district = step2.district.value;
  const street = step2.street.value;
  const number = step2.number.value;
  const complement = step2.complement.value;

  const ok =
    onlyDigits(cep).length === 8 &&
    requiredText(city, 2) &&
    requiredText(state, 2) &&
    requiredText(district, 2) &&
    requiredText(street, 2) &&
    requiredText(number, 1);

  if (!ok) {
    err2.hidden = false;
    return;
  }

  checkoutSession.address = {
    cep: cep.trim(),
    city: city.trim(),
    state: state.trim().toUpperCase(),
    district: district.trim(),
    street: street.trim(),
    number: number.trim(),
    complement: complement.trim(),
  };
  saveSession();
  updateSummary();
  setStep(3);
});

step3?.addEventListener("submit", (e) => {
  e.preventDefault();
  err3.hidden = true;

  const method = paymentMethod.value;

  if (!method) {
    err3.hidden = false;
    return;
  }

  // Regras demo para cartão
  if (method === "card") {
    const cardName = step3.cardName.value;
    const cardLast4 = step3.cardLast4.value;
    const cardExp = step3.cardExp.value;
    const cardCvv = step3.cardCvv.value;
    const fakeOk = step3.fakeDataConfirm.checked;

    const ok =
      requiredText(cardName, 3) &&
      onlyDigits(cardLast4).length === 4 &&
      /^\d{2}\/\d{2}$/.test(cardExp.trim()) &&
      onlyDigits(cardCvv).length >= 3 &&
      fakeOk;

    if (!ok) {
      err3.textContent =
        "Para cartão (demo), preencha nome, final (4), validade (MM/AA), CVV e confirme dados fictícios.";
      err3.hidden = false;
      return;
    }

    checkoutSession.payment = {
      method,
      card: {
        cardName: cardName.trim(),
        cardLast4: onlyDigits(cardLast4).slice(-4),
        cardExp: cardExp.trim(),
        cardCvv: onlyDigits(cardCvv),
      },
    };
  } else {
    checkoutSession.payment = { method };
  }

  saveSession();

  // Confirma pedido (demo)
  successView.hidden = false;
  step3.hidden = true;
  document.querySelectorAll(".checkout-steps .step").forEach((el) => el.classList.remove("active"));
  checkoutSubtitle.textContent = "Pedido criado (demo)";

  // Limpa carrinho
  cart = [];
  saveCart();
  updateBadge();
  renderCart();
  updateSummary();

  showToast("Pedido confirmado (demo).");
});

// ===== Bind product buttons =====
document.querySelectorAll(".add-to-cart").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const b = e.currentTarget;
    const id = b.dataset.id;
    const name = b.dataset.name;
    const price = Number(b.dataset.price);

    if (!id || !name || !price) {
      showToast("Configure data-id, data-name e data-price no botão.");
      return;
    }

    addToCart({ id, name, price });
  });
});

// Init
updateBadge();
renderCart();
updateSummary();
// ===== Contato: toast + limpar formulário (sem backend) =====
const contatoForm = document.querySelector(".contato-form");

contatoForm?.addEventListener("submit", (e) => {
  e.preventDefault();

  const form = e.currentTarget;
  const nome = form.nome?.value?.trim();
  const email = form.email?.value?.trim();
  const mensagem = form.mensagem?.value?.trim();

  if (!nome || !email || !mensagem) {
    showToast("Preencha nome, e-mail e mensagem.");
    return;
  }

  // Sucesso (demo)
  showToast("Mensagem enviada! Em breve entraremos em contato.");
  form.reset();
});
