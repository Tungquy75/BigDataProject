async function createStore(uri) {
  if (!uri) throw new Error('Thiếu MONGODB_URI trong backend/.env.');
    const { MongoClient } = require('mongodb');
    const client = new MongoClient(uri);
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || 'firecart');
    return {
      mode: 'MongoDB',
      async read() {
        const result = {};
        for (const name of ['products', 'users', 'orders']) result[name] = await db.collection(name).find({}, { projection: { _id: 0 } }).toArray();
        return result;
      },
      async write(data) {
        for (const name of ['products', 'users', 'orders']) {
          if (data[name].length) await db.collection(name).bulkWrite(data[name].map(item => ({ replaceOne: { filter: { id: item.id }, replacement: item, upsert: true } })));
        }
      },
      close: () => client.close()
    };
}
module.exports = { createStore };
