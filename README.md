# TreadShop

A demo e-commerce website built as a learning project. Products, categories,
and discounts are served from a SQLite database through a Node.js and Express
API. Payments are not real.

## Tech Stack

- HTML, CSS, JavaScript (frontend)
- Node.js and Express (backend API)
- SQLite (built-in `node:sqlite` module)
- Git and GitHub

## Run Locally

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000

## Database Design

```mermaid
erDiagram
  USERS ||--o{ PRODUCTS : "sells"
  USERS ||--o{ ORDERS : "places"
  USERS ||--o{ REVIEWS : "writes"
  USERS ||--o{ CART_ITEMS : "has"
  CATEGORIES ||--o{ PRODUCTS : "groups"
  PRODUCTS ||--o{ ORDER_ITEMS : "sold as"
  PRODUCTS ||--o{ REVIEWS : "receives"
  PRODUCTS ||--o{ CART_ITEMS : "added as"
  ORDERS ||--|{ ORDER_ITEMS : "contains"

  USERS {
    int id PK
    string name
    string email UK
    string password_hash
    string role
    string created_at
  }

  CATEGORIES {
    int id PK
    string name UK
  }

  PRODUCTS {
    int id PK
    string name
    string description
    float price
    string image
    int stock
    int discount_percent
    string offer_ends_at
    int category_id FK
    int seller_id FK
    string created_at
  }

  CART_ITEMS {
    int user_id PK, FK
    int product_id PK, FK
    int quantity
  }

  ORDERS {
    int id PK
    int user_id FK
    string status
    float total
    string shipping_address
    string created_at
  }

  ORDER_ITEMS {
    int id PK
    int order_id FK
    int product_id FK
    int quantity
    float unit_price
  }

  REVIEWS {
    int id PK
    int product_id FK
    int user_id FK
    int rating
    string comment
    string created_at
  }
```