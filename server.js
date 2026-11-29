const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const db = require("./db");
const authRoutes = require("./routes/auth");
const { requireAuth, requireRole } = require("./auth");

const app = express();
const PORT = 3000;

const PRODUCT_SELECT = `
  SELECT
    p.id,
    p.name,
    p.description,
    p.price,
    p.discount_percent,
    ROUND(p.price * (100 - p.discount_percent) / 100.0, 2) AS final_price,
    p.image,
    p.stock,
    c.name AS category
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.redirect("/html/index.html");
});

app.get("/api/admin/ping", requireAuth, requireRole("admin"), (req, res) => {
  res.json({ message: `Hello admin ${req.user.name}` });
});

app.get("/api/categories", (req, res) => {
  const categories = db
    .prepare("SELECT id, name FROM categories ORDER BY name")
    .all();
  res.json(categories);
});

app.get("/api/products", (req, res) => {
  const { category } = req.query;
  let products;

  if (category) {
    products = db
      .prepare(`${PRODUCT_SELECT} WHERE c.name = ? COLLATE NOCASE ORDER BY p.id`)
      .all(category);
  } else {
    products = db.prepare(`${PRODUCT_SELECT} ORDER BY p.id`).all();
  }

  res.json(products);
});

app.get("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "Invalid product ID" });
  }

  const product = db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(id);

  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  res.json(product);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});