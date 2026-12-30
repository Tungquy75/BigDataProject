const $ = id => document.getElementById(id);
const roles = { customer: 'Khách hàng', staff: 'Nhân viên bán hàng', manager: 'Quản lý cửa hàng', admin: 'Admin' };
const categories = ['Tất cả', 'Tai nghe', 'Loa', 'Bàn phím', 'Chuột', 'Đồng hồ'];
let role = 'customer', category = 'Tất cả', page = 'home', data = { products: [], orders: [] };
let cart = {};
try { cart = JSON.parse(localStorage.getItem('firecart-cart') || '{}'); } catch {}
const money = n => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';
const date = s => new Date(s).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const normalize = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const ico = name => '<span class="icon">' + icon(name) + '</span>';
let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3000);
}
async function request(url, body) {
  let response;
  try {
    response = await fetch(url, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch (error) {
    document.body.hidden = true;
    throw error;
  }
  if (response.status >= 500) document.body.hidden = true;
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Có lỗi xảy ra.');
  return result;
}
async function refresh() {
  data = await request('/api/shop?role=' + role);
  document.body.hidden = false;
  renderCatalog();
  renderWorkspace();
  updateCount();
}
function saveCart() {
  localStorage.setItem('firecart-cart', JSON.stringify(cart));
  updateCount();
}
function updateCount() {
  $('cart-count').textContent = Object.values(cart).reduce((a, b) => a + b, 0);
}
function renderCatalog() {
  $('categories').innerHTML = categories.map(c => '<button class="chip ' + (c === category ? 'active' : '') + '" data-category="' + esc(c) + '">' + esc(c) + '</button>').join('');
  const query = normalize($('search').value.trim());
  let products = data.products.filter(p => (category === 'Tất cả' || p.category === category) && normalize(p.name + ' ' + p.category + ' ' + p.description).includes(query));
  if ($('sort').value === 'asc') products.sort((a, b) => a.price - b.price);
  if ($('sort').value === 'desc') products.sort((a, b) => b.price - a.price);
  $('product-grid').innerHTML = products.length ? products.map(p =>
    '<article class="product-card"><div class="product-image" style="background:' + esc(p.color) + '" data-detail="' + esc(p.id) + '" role="button" tabindex="0" aria-label="Chi tiết ' + esc(p.name) + '">' +
    (p.badge ? '<span class="badge">' + esc(p.badge) + '</span>' : '') + artwork(p.art) + '</div>' +
    '<div class="product-info"><div class="product-category">' + esc(p.category) + '</div><h3 class="product-name" data-detail="' + esc(p.id) + '">' + esc(p.name) + '</h3>' +
    '<div class="rating">' + ico('star') + esc(p.rating) + ' <span>· Còn ' + p.stock + '</span></div>' +
    '<div class="price-row"><div><div class="price">' + money(p.price) + '</div>' + (p.oldPrice > p.price ? '<div class="old-price">' + money(p.oldPrice) + '</div>' : '') + '</div>' +
    '<button class="add" data-add="' + esc(p.id) + '" aria-label="Thêm vào giỏ" ' + (p.stock ? '' : 'disabled') + '>' + ico('plus') + '</button></div></div></article>'
  ).join('') : '<div class="empty">Không tìm thấy sản phẩm phù hợp.</div>';
}
function modal(title, content) {
  $('modal-content').innerHTML = '<div class="modal-head"><h2>' + esc(title) + '</h2><button class="close" data-close aria-label="Đóng">' + ico('close') + '</button></div>' + content;
  if (!$('modal').open) $('modal').showModal();
}
function closeModal() { $('modal').close(); }
function add(id) {
  const p = data.products.find(x => x.id === id);
  if (!p || (cart[id] || 0) >= p.stock) return toast('Đã đạt số lượng tồn kho.');
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  toast('Đã thêm vào giỏ hàng.');
}
function detail(id) {
  const p = data.products.find(x => x.id === id);
  if (!p) return;
  modal(p.name, '<div class="product-image" style="background:' + esc(p.color) + ';border-radius:15px;cursor:default">' + artwork(p.art) + '</div>' +
    '<div class="stack" style="margin-top:15px"><p>' + esc(p.description) + '</p><div class="price">' + money(p.price) + '</div><button class="primary" data-add="' + esc(id) + '" ' + (p.stock ? '' : 'disabled') + '>Thêm vào giỏ</button></div>');
}
function cartItems() {
  return Object.entries(cart).map(([id, quantity]) => ({ p: data.products.find(p => p.id === id), quantity })).filter(x => x.p && x.quantity > 0);
}
function showCart() {
  const items = cartItems();
  if (!items.length) return modal('Giỏ hàng', '<div class="empty">Giỏ hàng đang trống.</div>');
  const total = items.reduce((s, x) => s + x.p.price * x.quantity, 0);
  modal('Giỏ hàng', '<div class="stack">' + items.map(({ p, quantity }) =>
    '<div class="line-item"><div><strong>' + esc(p.name) + '</strong><small>' + money(p.price) + '</small></div><div class="qty"><button data-qty="' + esc(p.id) + '" data-delta="-1">−</button><span>' + quantity + '</span><button data-qty="' + esc(p.id) + '" data-delta="1">+</button></div></div>'
  ).join('') + '</div><div class="total"><span>Tổng cộng</span><span>' + money(total) + '</span></div><button class="primary" data-checkout>Tiến hành thanh toán ' + ico('arrow') + '</button>');
}
function checkout() {
  modal('Thanh toán', '<form id="checkout-form" class="stack"><div class="muted">Người nhận · Minh Anh</div><label class="field">Địa chỉ giao hàng<input name="address" required placeholder="Số nhà, đường, tỉnh/thành phố"></label><label class="field">Phương thức thanh toán<select name="payment"><option value="COD">Thanh toán khi nhận hàng (COD)</option></select></label><div class="total"><span>Tổng cộng</span><span>' + money(cartItems().reduce((s, x) => s + x.p.price * x.quantity, 0)) + '</span></div><button class="primary" type="submit">Đặt hàng</button></form>');
}
function showRoles() {
  modal('Vai trò trải nghiệm', '<p class="muted" style="margin-bottom:12px">Chọn vai trò để xem các nghiệp vụ tương ứng trong bản học tập.</p><div class="stack">' +
    Object.entries(roles).map(([key, label]) => '<button class="role-option ' + (role === key ? 'selected' : '') + '" data-role="' + key + '">' + esc(label) + '</button>').join('') + '</div>');
}
function navigate(next) {
  page = next;
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === next));
  $('workspace').hidden = next !== 'orders';
  if (next === 'orders') {
    renderWorkspace();
    $('workspace').scrollIntoView({ behavior: 'smooth' });
  } else $(next).scrollIntoView({ behavior: 'smooth' });
}
function renderWorkspace() {
  if (page !== 'orders') return;
  const staff = role !== 'customer';
  const orders = data.orders;
  const revenue = orders.filter(o => o.status === 'Đã giao').reduce((s, o) => s + o.total, 0);
  $('workspace').innerHTML = '<div class="section-heading"><div><div class="kicker">' + esc(roles[role].toUpperCase()) + '</div><h2>' + (staff ? 'Quản lý bán hàng' : 'Lịch sử đơn hàng') + '</h2><p>' + (staff ? 'Theo dõi và xử lý đơn hàng của cửa hàng.' : 'Theo dõi trạng thái các đơn hàng của bạn.') + '</p></div><button class="secondary" data-roles>Đổi vai trò</button></div>' +
    '<div class="stats"><div class="stat"><span class="muted">Tổng đơn hàng</span><strong>' + orders.length + '</strong></div><div class="stat"><span class="muted">Đang xử lý</span><strong>' + orders.filter(o => o.status === 'Đang xử lý').length + '</strong></div><div class="stat"><span class="muted">Doanh thu đã giao</span><strong>' + money(revenue) + '</strong></div></div>' +
    '<label class="field" style="margin:18px 0">Tìm đơn hàng<input id="order-search" placeholder="Mã đơn, khách hàng, số tiền..."></label><div id="order-list"></div>' +
    (role === 'manager' || role === 'admin' ? '<div class="section-heading" style="margin:25px 0 12px"><h2>Sản phẩm và tồn kho</h2><button class="primary" data-product="">Thêm sản phẩm</button></div><label class="field" style="margin-bottom:12px">Tìm sản phẩm<input id="inventory-search" placeholder="Tên hoặc danh mục"></label><div id="inventory-list"></div>' : '') +
    (role === 'admin' ? '<h2 style="margin:24px 0 12px">Tài khoản mẫu</h2><div class="table-wrap"><table><thead><tr><th>Tên</th><th>Vai trò</th></tr></thead><tbody>' + data.users.map(u => '<tr><td>' + esc(u.name) + '</td><td>' + esc(roles[u.role]) + '</td></tr>').join('') + '</tbody></table></div>' : '');
  $('order-search').addEventListener('input', renderOrders);
  if ($('inventory-search')) $('inventory-search').addEventListener('input', renderInventory);
  renderOrders();
  renderInventory();
}
function renderOrders() {
  if (!$('order-list')) return;
  const q = normalize($('order-search').value);
  const orders = data.orders.filter(o => normalize(o.id + ' ' + o.customerName + ' ' + o.total + ' ' + money(o.total) + ' ' + o.status).includes(q));
  $('order-list').innerHTML = orders.length ? orders.map(o => {
    const next = { 'Đang xử lý': 'Đang giao', 'Đang giao': 'Đã giao' }[o.status];
    return '<article class="order-card"><div class="line-item" style="border:0;padding:0"><h3>' + esc(o.id) + '</h3><span class="status">' + esc(o.status) + '</span></div>' +
      '<p class="muted">' + esc(date(o.createdAt)) + ' · ' + esc(o.customerName) + '</p><p>' + o.items.map(i => esc(i.name) + ' × ' + i.quantity).join(', ') + '</p>' +
      '<div class="price-row"><strong>' + money(o.total) + '</strong>' + (role !== 'customer' && next ? '<button class="secondary" data-status="' + esc(o.id) + '" data-next="' + esc(next) + '">' + esc(next) + '</button>' : '') + '</div></article>';
  }).join('') : '<div class="empty">Không có đơn hàng phù hợp.</div>';
}
function renderInventory() {
  if (!$('inventory-list')) return;
  const q = normalize($('inventory-search').value);
  const products = data.products.filter(p => normalize(p.name + ' ' + p.category).includes(q));
  $('inventory-list').innerHTML = '<div class="table-wrap"><table><thead><tr><th>Sản phẩm</th><th>Giá</th><th>Tồn kho</th><th></th></tr></thead><tbody>' +
    products.map(p => '<tr><td>' + esc(p.name) + '</td><td>' + money(p.price) + '</td><td>' + p.stock + '</td><td><button class="secondary" data-product="' + esc(p.id) + '">Sửa</button></td></tr>').join('') + '</tbody></table></div>';
}
function productForm(id) {
  const p = data.products.find(x => x.id === id) || { name: '', price: '', stock: 0, category: 'Tai nghe', description: '', art: 'headphones', color: '#e9e6ff' };
  modal(id ? 'Sửa sản phẩm' : 'Thêm sản phẩm', '<form id="product-form" class="stack" data-id="' + esc(id) + '">' +
    '<label class="field">Tên sản phẩm<input name="name" required value="' + esc(p.name) + '"></label>' +
    '<label class="field">Danh mục<select name="category">' + categories.slice(1).map(c => '<option ' + (c === p.category ? 'selected' : '') + '>' + esc(c) + '</option>').join('') + '</select></label>' +
    '<label class="field">Giá (VND)<input name="price" type="number" min="1" required value="' + esc(p.price) + '"></label>' +
    '<label class="field">Tồn kho<input name="stock" type="number" min="0" required value="' + esc(p.stock) + '"></label>' +
    '<label class="field">Mô tả<textarea name="description">' + esc(p.description) + '</textarea></label><button class="primary">Lưu sản phẩm</button></form>');
}
document.addEventListener('click', async event => {
  const b = event.target.closest('button,[data-detail],a[data-nav]');
  if (!b) return;
  try {
    if (b.dataset.nav) { event.preventDefault(); navigate(b.dataset.nav); }
    else if (b.id === 'explore') navigate('catalog');
    else if (b.id === 'cart-open') showCart();
    else if (b.id === 'profile-open' || b.hasAttribute('data-roles')) showRoles();
    else if (b.hasAttribute('data-close')) closeModal();
    else if (b.dataset.category) { category = b.dataset.category; renderCatalog(); }
    else if (b.dataset.detail) detail(b.dataset.detail);
    else if (b.dataset.add) add(b.dataset.add);
    else if (b.dataset.qty) {
      const id = b.dataset.qty, p = data.products.find(x => x.id === id);
      cart[id] = Math.min(p ? p.stock : 0, (cart[id] || 0) + Number(b.dataset.delta));
      if (cart[id] <= 0) delete cart[id];
      saveCart(); showCart();
    } else if (b.hasAttribute('data-checkout')) checkout();
    else if (b.dataset.role) {
      role = b.dataset.role; closeModal();
      await refresh(); navigate('orders'); toast('Đang xem vai trò ' + roles[role]);
    } else if (b.dataset.status) {
      await request('/api/order-status', { id: b.dataset.status, status: b.dataset.next });
      await refresh(); toast('Đã cập nhật đơn hàng.');
    } else if (b.hasAttribute('data-product')) productForm(b.dataset.product);
  } catch (error) { toast(error.message); }
});
document.addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-detail][tabindex]')) {
    event.preventDefault(); detail(event.target.dataset.detail);
  }
});
document.addEventListener('submit', async event => {
  if (!['checkout-form', 'product-form'].includes(event.target.id)) return;
  event.preventDefault();
  const form = event.target, values = Object.fromEntries(new FormData(form));
  const submit = form.querySelector('[type="submit"],button');
  submit.disabled = true;
  try {
    if (form.id === 'checkout-form') {
      const order = await request('/api/orders', { ...values, items: cartItems().map(x => ({ productId: x.p.id, quantity: x.quantity })) });
      cart = {}; saveCart(); await refresh(); closeModal();
      modal('Đặt hàng thành công', '<p>Đơn hàng <strong>' + esc(order.id) + '</strong> đã được ghi nhận.</p><button class="primary" style="margin-top:15px" data-history>Xem lịch sử</button>');
    } else {
      const original = data.products.find(p => p.id === form.dataset.id);
      const artMap = { 'Tai nghe': 'headphones', 'Loa': 'speaker', 'Bàn phím': 'keyboard', 'Chuột': 'mouse', 'Đồng hồ': 'watch' };
      await request('/api/products', { ...values, id: form.dataset.id || undefined, price: Number(values.price), stock: Number(values.stock), art: artMap[values.category], color: original ? original.color : '#e9e6ff' });
      await refresh(); closeModal(); toast('Đã lưu sản phẩm.');
    }
  } catch (error) { toast(error.message); }
  finally { submit.disabled = false; }
});
document.addEventListener('click', event => {
  if (event.target.closest('[data-history]')) { closeModal(); navigate('orders'); }
});
$('search').addEventListener('input', () => {
  category = 'Tất cả'; renderCatalog();
  if (page !== 'catalog') navigate('catalog');
});
$('sort').addEventListener('change', renderCatalog);
$('modal').addEventListener('click', event => { if (event.target === $('modal')) closeModal(); });
refresh().catch(error => { $('product-grid').innerHTML = '<div class="empty">' + esc(error.message) + '</div>'; });
