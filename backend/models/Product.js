const { randomUUID } = require('node:crypto');

function createProduct(body, existing) {
  return {
    id: existing ? existing.id : 'p' + randomUUID().slice(0, 8),
    name: body.name.trim(),
    category: body.category,
    price: body.price,
    stock: body.stock,
    description: String(body.description || ''),
    art: body.art || 'headphones',
    color: body.color || '#e9e6ff',
    rating: existing ? existing.rating : 5,
    badge: existing ? existing.badge : 'Mới',
    oldPrice: existing ? existing.oldPrice : 0
  };
}
module.exports = { createProduct };
