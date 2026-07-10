# 🛒 Spencer — Supermarket Billing System

A point-of-sale / billing system for **Spencer Supermarket**.

- **Backend** — Java 17 + Spring Boot REST API (products, billing, sales history) with an in-memory H2 database.
- **Frontend** — Next.js 14 (TypeScript, App Router) — a touch-friendly POS screen, product management, and sales history.

```
spencer/
├── backend/          Spring Boot (Java) REST API      → http://localhost:8080
├── frontend/         Next.js (TypeScript) UI          → http://localhost:3000
└── docker-compose.yml
```

## Features

- **Billing (POS):** search the catalogue, tap to add to cart, adjust quantities, apply a discount, choose a payment method, and generate a printable receipt. Stock and GST are handled automatically.
- **Products:** add / edit / delete products (name, category, barcode, price, GST %, stock) with low-stock highlighting.
- **Sales History:** browse every bill and re-open its receipt; see totals collected.

---

## ▶️ Running it

Your machine has Java 17 but **no Maven and only an old Node.js**, so the
recommended path is Docker (already installed). Docker builds the Java jar and
runs the Node frontend inside containers — nothing else to install.

### Option A — Docker (recommended, one command)

```bash
cd /d/spencer          # or D:\spencer in PowerShell
docker compose up --build
```

Then open:

- Frontend: <http://localhost:3000>
- Backend API: <http://localhost:8080/api/products>

Stop with `Ctrl+C`, or `docker compose down`.

### Option B — Run each part natively

Requires installing **Maven** and **Node.js 18+** first.

**Backend**
```bash
cd backend
mvn spring-boot:run          # → http://localhost:8080
```

**Frontend**
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                  # → http://localhost:3000
```

---

## 🔌 API reference

| Method | Endpoint             | Description                          |
|--------|----------------------|--------------------------------------|
| GET    | `/api/products`      | List products (`?q=` to search)      |
| POST   | `/api/products`      | Create a product                     |
| PUT    | `/api/products/{id}` | Update a product                     |
| DELETE | `/api/products/{id}` | Delete a product                     |
| GET    | `/api/bills`         | List bills (newest first)            |
| GET    | `/api/bills/{id}`    | Get one bill                         |
| POST   | `/api/bills`         | Create a bill (checkout)             |

**Create-bill payload**
```json
{
  "customerName": "Ravi",
  "paymentMethod": "UPI",
  "discount": 20,
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 4, "quantity": 1 }
  ]
}
```

The backend looks up each product, computes line totals + GST, subtracts the
discount, and decrements stock — all inside one transaction.

---

## 🗄️ Notes

- Data lives in an **in-memory H2 database**, so it resets when the backend
  restarts. A starter catalogue of 12 products is seeded on first boot. To
  persist data, switch `spring.datasource.url` in
  `backend/src/main/resources/application.properties` to a file-based H2 URL
  (e.g. `jdbc:h2:file:./data/spencerdb`) or a real database.
- H2 web console (dev): <http://localhost:8080/h2-console>
  (JDBC URL `jdbc:h2:mem:spencerdb`, user `sa`, no password).
- Money is handled with `BigDecimal` on the server for correct rounding.
