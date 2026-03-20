function makePlaceholder(label, toneA = "#dff6ff", toneB = "#bde7ff", accent = "#0b69c7") {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${toneA}"/><stop offset="100%" stop-color="${toneB}"/></linearGradient></defs>
      <rect width="320" height="220" rx="28" fill="url(#g)"/>
      <circle cx="252" cy="58" r="44" fill="${accent}" opacity="0.15"/>
      <circle cx="84" cy="174" r="58" fill="${accent}" opacity="0.08"/>
      <rect x="28" y="32" width="86" height="86" rx="22" fill="${accent}" opacity="0.14"/>
      <path d="M52 95L72 70L91 90L112 63L136 95" stroke="${accent}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="108" cy="58" r="10" fill="${accent}"/>
      <text x="28" y="152" fill="#0f3141" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700">${label}</text>
      <text x="28" y="184" fill="#4f7282" font-family="Segoe UI, Arial, sans-serif" font-size="16">HMF Product Image</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const DEMO_DATA = {
  products: [
    { id: 1, name: "Sulphuric Acid", category: "Industrial Chemical", price: 850, stock: 18, image: makePlaceholder("Sulphuric Acid", "#dff5ff", "#b5ecff", "#0b69c7") },
    { id: 2, name: "Caustic Soda", category: "Cleaning Agent", price: 640, stock: 7, image: makePlaceholder("Caustic Soda", "#e3ffe2", "#c9f6d8", "#159f19") },
    { id: 3, name: "Hydrogen Peroxide", category: "Oxidizer", price: 920, stock: 12, image: makePlaceholder("Hydrogen Peroxide", "#eef3ff", "#d8e5ff", "#2552b8") },
    { id: 4, name: "Liquid Chlorine", category: "Water Treatment", price: 560, stock: 5, image: makePlaceholder("Liquid Chlorine", "#dffcff", "#b8f5ef", "#0c8e90") }
  ],
  customers: [
    { id: 1, name: "Ramesh Traders", phone: "9876543210", visits: 12, totalSpent: 14250 },
    { id: 2, name: "Star Clean Solutions", phone: "9898989898", visits: 6, totalSpent: 8650 },
    { id: 3, name: "Green Field Agro", phone: "9123456780", visits: 9, totalSpent: 11240 }
  ],
  invoices: [
    { id: "INV-1001", customerName: "Ramesh Traders", productName: "Sulphuric Acid", quantity: 3, amount: 2550, paymentMethod: "UPI", date: "2026-03-19 10:15" },
    { id: "INV-1002", customerName: "Star Clean Solutions", productName: "Caustic Soda", quantity: 2, amount: 1280, paymentMethod: "Cash", date: "2026-03-19 12:10" },
    { id: "INV-1003", customerName: "Green Field Agro", productName: "Hydrogen Peroxide", quantity: 4, amount: 3680, paymentMethod: "QR Code", date: "2026-03-20 09:20" }
  ],
  settings: {
    qrCodeImage: makePlaceholder("Scan & Pay", "#eefaff", "#dbf4ff", "#0b69c7"),
    upiId: "hmfchemical@upi"
  }
};

const STORAGE_KEY = "hmf-chemical-enterprises-data";
const state = { data: loadData() };

function normalizeData(data) {
  const fallback = structuredClone(DEMO_DATA);
  const normalized = data || fallback;
  normalized.products = (normalized.products || fallback.products).map((product, index) => ({
    ...fallback.products[index % fallback.products.length],
    ...product,
    image: product.image || fallback.products[index % fallback.products.length].image
  }));
  normalized.customers = normalized.customers || fallback.customers;
  normalized.invoices = normalized.invoices || fallback.invoices;
  normalized.settings = { ...fallback.settings, ...(normalized.settings || {}) };
  return normalized;
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return normalizeData(saved ? JSON.parse(saved) : structuredClone(DEMO_DATA));
  } catch {
    return structuredClone(DEMO_DATA);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
}

function money(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Unable to read file"));
    reader.readAsDataURL(file);
  });
}

function getProductByName(name) {
  return state.data.products.find((item) => item.name === name);
}

function renderStats() {
  const totalSales = state.data.invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const stats = [
    { label: "Total sales", value: money(totalSales), meta: "Demo lifetime billing" },
    { label: "Products", value: state.data.products.length, meta: "Items in inventory" },
    { label: "Low stock alerts", value: state.data.products.filter((product) => product.stock <= 7).length, meta: "Products below threshold" },
    { label: "Customers", value: state.data.customers.length, meta: "Saved customer records" }
  ];
  document.getElementById("stats-grid").innerHTML = stats.map((item) => `<article class="stat-card"><p class="eyebrow">${item.label}</p><h3>${item.value}</h3><p class="muted">${item.meta}</p></article>`).join("");
}

function renderLowStock() {
  const items = state.data.products.filter((product) => product.stock <= 7).map((product) => `
    <div class="list-item">
      <div class="list-inline">
        <img src="${product.image}" alt="${product.name}" class="mini-thumb">
        <div><strong>${product.name}</strong><span class="muted">${product.category}</span></div>
      </div>
      <span class="badge low">${product.stock} left</span>
    </div>
  `).join("");
  document.getElementById("low-stock-list").innerHTML = items || `<div class="empty-state">No low-stock items right now.</div>`;
}

function renderInvoices() {
  const recent = [...state.data.invoices].slice(-4).reverse();
  document.getElementById("invoice-list").innerHTML = recent.map((invoice) => `
    <div class="list-item">
      <div><strong>${invoice.id}</strong><span class="muted">${invoice.customerName} | ${invoice.productName}</span></div>
      <div><strong>${money(invoice.amount)}</strong><span class="muted">${invoice.paymentMethod}</span></div>
    </div>
  `).join("");
}

function renderInventory() {
  document.getElementById("inventory-table").innerHTML = state.data.products.map((product) => `
    <tr>
      <td><div class="table-product"><img src="${product.image}" alt="${product.name}" class="mini-thumb"><span>${product.name}</span></div></td>
      <td>${product.category}</td>
      <td>${money(product.price)}</td>
      <td>${product.stock}</td>
      <td><span class="badge ${product.stock <= 7 ? "low" : "ok"}">${product.stock <= 7 ? "Low stock" : "In stock"}</span></td>
    </tr>
  `).join("");

  document.getElementById("product-select").innerHTML = state.data.products.map((product) => `<option value="${product.name}">${product.name} (${product.stock} in stock)</option>`).join("");

  document.getElementById("product-menu-grid").innerHTML = state.data.products.map((product) => `
    <article class="product-card">
      <img src="${product.image}" alt="${product.name}" class="product-image">
      <div class="product-copy"><strong>${product.name}</strong><span class="muted">${product.category}</span></div>
      <div class="product-meta"><span>${money(product.price)}</span><span class="badge ${product.stock <= 7 ? "low" : "ok"}">${product.stock} in stock</span></div>
    </article>
  `).join("");
}

function renderCustomers() {
  document.getElementById("customer-grid").innerHTML = state.data.customers.map((customer) => `<article class="customer-card"><strong>${customer.name}</strong><p>Phone: ${customer.phone}</p><p>Visits: ${customer.visits}</p><p>Total spent: ${money(customer.totalSpent)}</p></article>`).join("");
}

function renderReports() {
  const totals = { Cash: 0, UPI: 0, "QR Code": 0 };
  const productTotals = {};
  state.data.invoices.forEach((invoice) => {
    totals[invoice.paymentMethod] += invoice.amount;
    productTotals[invoice.productName] = (productTotals[invoice.productName] || 0) + invoice.quantity;
  });
  const invoiceAverage = state.data.invoices.length ? Math.round(state.data.invoices.reduce((sum, item) => sum + item.amount, 0) / state.data.invoices.length) : 0;
  const bestPayment = Object.entries(totals).sort((a, b) => b[1] - a[1])[0]?.[0] || "None";
  const topItem = Object.entries(productTotals).sort((a, b) => b[1] - a[1])[0]?.[0] || "None";

  document.getElementById("report-stats").innerHTML = [
    { label: "Today demo sales", value: money(state.data.invoices.slice(-2).reduce((sum, item) => sum + item.amount, 0)), meta: "Latest invoice activity" },
    { label: "Average invoice", value: money(invoiceAverage), meta: "Across all bills" },
    { label: "Best payment mode", value: bestPayment, meta: "Highest collection share" },
    { label: "Top item", value: topItem, meta: "Most units sold" }
  ].map((item) => `<article class="stat-card"><p class="eyebrow">${item.label}</p><h3>${item.value}</h3><p class="muted">${item.meta}</p></article>`).join("");

  document.getElementById("payment-summary").innerHTML = Object.entries(totals).map(([method, amount]) => `<div class="payment-row"><strong>${method}</strong><span>${money(amount)}</span></div>`).join("");
  document.getElementById("product-summary").innerHTML = Object.entries(productTotals).sort((a, b) => b[1] - a[1]).map(([name, qty]) => `<div class="product-row"><strong>${name}</strong><span>${qty} units sold</span></div>`).join("") || `<div class="empty-state">No product movement yet.</div>`;
}

function renderLatestInvoice() {
  const latest = state.data.invoices[state.data.invoices.length - 1];
  const preview = document.getElementById("latest-invoice");
  if (!latest) {
    preview.textContent = "No invoice created yet.";
    return;
  }
  preview.classList.remove("empty-state");
  preview.innerHTML = `<strong>${latest.id}</strong><div>Customer: ${latest.customerName}</div><div>Product: ${latest.productName}</div><div>Quantity: ${latest.quantity}</div><div>Payment: ${latest.paymentMethod}</div><div>Total: ${money(latest.amount)}</div><div>Date: ${latest.date}</div>`;
}

function renderQrCard() {
  document.getElementById("qr-preview-image").src = state.data.settings.qrCodeImage;
  document.getElementById("qr-upi-id").textContent = state.data.settings.upiId || "No UPI ID saved";
}

function renderAll() {
  renderStats();
  renderLowStock();
  renderInvoices();
  renderInventory();
  renderCustomers();
  renderReports();
  renderLatestInvoice();
  renderQrCard();
}

function setupNavigation() {
  document.querySelectorAll(".nav-link").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-link").forEach((link) => link.classList.remove("active"));
      document.querySelectorAll(".panel").forEach((panel) => panel.classList.remove("active"));
      button.classList.add("active");
      document.getElementById(button.dataset.target).classList.add("active");
    });
  });
}

function setupInvoiceForm() {
  const formElement = document.getElementById("invoice-form");
  const paymentSelect = formElement.querySelector('select[name="paymentMethod"]');
  const qrHint = document.getElementById("qr-payment-hint");
  const updateQrHint = () => { qrHint.hidden = paymentSelect.value !== "QR Code"; };
  paymentSelect.addEventListener("change", updateQrHint);
  updateQrHint();

  formElement.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const product = getProductByName(form.get("productName"));
    const quantity = Number(form.get("quantity"));
    if (!product || quantity < 1) return;
    if (quantity > product.stock) {
      alert("Not enough stock for this invoice.");
      return;
    }
    const customerName = String(form.get("customerName")).trim();
    const amount = product.price * quantity;
    state.data.invoices.push({
      id: `INV-${1000 + state.data.invoices.length + 1}`,
      customerName,
      productName: product.name,
      quantity,
      amount,
      paymentMethod: String(form.get("paymentMethod")),
      date: new Date().toLocaleString("en-IN")
    });
    product.stock -= quantity;
    let customer = state.data.customers.find((item) => item.name.toLowerCase() === customerName.toLowerCase());
    if (!customer) {
      customer = { id: state.data.customers.length + 1, name: customerName, phone: "Add phone number", visits: 0, totalSpent: 0 };
      state.data.customers.push(customer);
    }
    customer.visits += 1;
    customer.totalSpent += amount;
    saveData();
    renderAll();
    event.currentTarget.reset();
    updateQrHint();
  });
}

function setupProductForm() {
  const formElement = document.getElementById("add-product-form");
  const previewImage = document.getElementById("new-product-preview");
  let imageData = "";

  formElement.querySelector('input[name="productImage"]').addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      imageData = "";
      previewImage.src = makePlaceholder("Preview", "#eefaff", "#dceeff", "#0b69c7");
      return;
    }
    imageData = await fileToDataUrl(file);
    previewImage.src = imageData;
  });

  formElement.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("productName")).trim();
    const category = String(form.get("category")).trim();
    const price = Number(form.get("price"));
    const stock = Number(form.get("stock"));
    if (!name || !category || price <= 0 || stock < 0) {
      alert("Please enter valid product details.");
      return;
    }
    state.data.products.unshift({
      id: Date.now(),
      name,
      category,
      price,
      stock,
      image: imageData || makePlaceholder(name.slice(0, 18), "#eefaff", "#dceeff", "#0b69c7")
    });
    saveData();
    renderAll();
    event.currentTarget.reset();
    imageData = "";
    previewImage.src = makePlaceholder("Preview", "#eefaff", "#dceeff", "#0b69c7");
  });
}

function setupQrForm() {
  const formElement = document.getElementById("qr-form");
  const qrPreview = document.getElementById("qr-preview-image");
  let qrImageData = state.data.settings.qrCodeImage;

  formElement.querySelector('input[name="qrImage"]').addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    qrImageData = await fileToDataUrl(file);
    qrPreview.src = qrImageData;
  });

  formElement.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    state.data.settings.qrCodeImage = qrImageData;
    state.data.settings.upiId = String(form.get("upiId")).trim() || "No UPI ID saved";
    saveData();
    renderQrCard();
  });
}

function setupActions() {
  document.getElementById("seed-demo").addEventListener("click", () => {
    state.data = structuredClone(DEMO_DATA);
    saveData();
    renderAll();
    document.getElementById("new-product-preview").src = makePlaceholder("Preview", "#eefaff", "#dceeff", "#0b69c7");
    document.getElementById("qr-form").reset();
    document.getElementById("qr-form").elements.upiId.value = state.data.settings.upiId;
  });

  document.getElementById("export-data").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hmf-chemical-enterprises-data.json";
    link.click();
    URL.revokeObjectURL(url);
  });
}

function setupInitialValues() {
  document.getElementById("new-product-preview").src = makePlaceholder("Preview", "#eefaff", "#dceeff", "#0b69c7");
  document.getElementById("qr-form").elements.upiId.value = state.data.settings.upiId;
}

setupNavigation();
setupInvoiceForm();
setupProductForm();
setupQrForm();
setupActions();
setupInitialValues();
renderAll();
