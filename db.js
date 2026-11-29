const { DatabaseSync } = require("node:sqlite");
const path = require("path");

const db = new DatabaseSync(path.join(__dirname, "shop.db"));

db.exec("PRAGMA foreign_keys = ON;");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'buyer'
      CHECK (role IN ('buyer', 'seller', 'admin')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    price REAL NOT NULL CHECK (price >= 0),
    image TEXT NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    discount_percent INTEGER NOT NULL DEFAULT 0
      CHECK (discount_percent BETWEEN 0 AND 100),
    offer_ends_at TEXT,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    seller_id INTEGER REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS cart_items (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    PRIMARY KEY (user_id, product_id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
    total REAL NOT NULL CHECK (total >= 0),
    shipping_address TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price REAL NOT NULL CHECK (unit_price >= 0)
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (product_id, user_id)
  );
`);

const { count } = db.prepare("SELECT COUNT(*) AS count FROM products").get();

if (count === 0) {
  const insertCategory = db.prepare("INSERT INTO categories (name) VALUES (?)");
  const furnitureId = insertCategory.run("Furniture").lastInsertRowid;
  const electronicsId = insertCategory.run("Electronics").lastInsertRowid;

  const insertProduct = db.prepare(`
    INSERT INTO products
      (name, description, price, image, stock, discount_percent, category_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertProduct.run("Seater Sofa", "Comfortable three-seater sofa for the living room.", 89.99, "/images/product-1.jpg", 10, 15, furnitureId);
  insertProduct.run("Office Chair", "Ergonomic chair with adjustable height.", 69.99, "/images/product-2.jpg", 25, 0, furnitureId);
  insertProduct.run("Office Desk", "Spacious desk for work and study.", 99.99, "/images/product-3.jpg", 8, 0, furnitureId);
  insertProduct.run("TV", "Smart TV with a sharp, bright display.", 149.99, "/images/product-4.jpg", 5, 20, electronicsId);
}

module.exports = db;