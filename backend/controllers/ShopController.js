const { statuses, createOrder } = require('../models/Order');
const { createProduct } = require('../models/Product');
function fail(message, status = 400) { throw Object.assign(new Error(message), { status }); }
function createShop(store) {
  let queue = Promise.resolve();
  function change(fn) {
    const task = queue.then(async () => {
      const data = await store.read();
      const result = fn(data);
      await store.write(data);
      return result;
    });
    queue = task.catch(() => {});
    return task;
  }
  return {
    async snapshot(role) {
      await queue;
      const data = await store.read();
      return { products: data.products, orders: role === 'customer' ? data.orders.filter(o => o.customerId === 'customer') : data.orders, users: data.users, mode: store.mode };
    },
    order(body) {
      return change(data => {
        if (!Array.isArray(body.items) || !body.items.length) fail('Giỏ hàng trống.');
        if (typeof body.address !== 'string' || !body.address.trim()) fail('Vui lòng nhập địa chỉ giao hàng.');
        if (body.payment !== 'COD') fail('Chỉ hỗ trợ thanh toán khi nhận hàng.');
        const quantities = new Map();
        for (const item of body.items) {
          if (!Number.isInteger(item.quantity) || item.quantity < 1) fail('Số lượng không hợp lệ.');
          quantities.set(item.productId, (quantities.get(item.productId) || 0) + item.quantity);
        }
        const items = [];
        for (const [id, quantity] of quantities) {
          const product = data.products.find(p => p.id === id);
          if (!product || quantity > product.stock) fail('Sản phẩm không đủ tồn kho.');
          product.stock -= quantity;
          items.push({ productId: id, name: product.name, price: product.price, quantity });
        }
        const order = createOrder(items, body.address);
        data.orders.unshift(order);
        return order;
      });
    },
    status(id, status) {
      return change(data => {
        const order = data.orders.find(o => o.id === id);
        if (!order) fail('Không tìm thấy đơn hàng.', 404);
        if (statuses.indexOf(status) !== statuses.indexOf(order.status) + 1 || !statuses.includes(status)) fail('Trạng thái chuyển tiếp không hợp lệ.');
        order.status = status;
        return order;
      });
    },
    product(body) {
      return change(data => {
        if (typeof body.name !== 'string' || !body.name.trim() || !Number.isFinite(body.price) || body.price <= 0 || !Number.isInteger(body.stock) || body.stock < 0) fail('Tên, giá hoặc tồn kho không hợp lệ.');
        const existing = data.products.find(p => p.id === body.id);
        if (body.id && !existing) fail('Không tìm thấy sản phẩm.', 404);
        const product = createProduct(body, existing);
        if (existing) Object.assign(existing, product); else data.products.push(product);
        return product;
      });
    }
  };
}
module.exports = { createShop };
