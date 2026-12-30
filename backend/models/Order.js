const { randomUUID } = require('node:crypto');
const statuses = ['Đang xử lý', 'Đang giao', 'Đã giao'];

function createOrder(items, address) {
  return {
    id: 'FC' + randomUUID().slice(0, 8).toUpperCase(),
    customerId: 'customer',
    customerName: 'Minh Anh',
    createdAt: new Date().toISOString(),
    status: statuses[0],
    payment: 'COD',
    address: address.trim(),
    items,
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  };
}
module.exports = { statuses, createOrder };
