# POS Pro – Multi-Store Point of Sale System

A full-stack **multi-tenant SaaS Point of Sale (POS)** application for retail chains, supermarkets and shops.
Many businesses (stores) can sign up on one platform; each store has several branches, its own products,
staff, customers and sales reports, and nobody can see another store's data.

**Tech stack:** Java 17 · Spring Boot 3 · Spring Security + JWT · Spring Data JPA (Hibernate) · MySQL ·
React 18 · Redux Toolkit · React Router · Axios · Tailwind CSS · Recharts

## 🔴 Live demo

**Try it here: https://sampath-pos-demo.onrender.com** (nothing to install)

| Role | Email | Password |
|---|---|---|
| Store Admin (owner) | owner@pos.com | password123 |
| Branch Manager | manager@pos.com | password123 |
| Cashier | cashier@pos.com | password123 |
| Platform Admin | admin@pos.com | password123 |

> Hosted on a free server: if nobody has used it for a while, the first load can take about a minute while it wakes up.
> The demo uses an in-memory database that resets on every restart, so feel free to try anything.

![POS terminal](docs/screenshots/pos-terminal.png)

---

## Features

### Four roles, three dashboards
| Role | What they can do |
|---|---|
| **Cashier** | Checkout screen: search products, cart, customer lookup, discount, Cash / Card / UPI payment, printable receipt, refunds, start / end shift with a sales summary |
| **Branch Manager** | Branch dashboard (today's sales, orders, refunds, low-stock alerts, 7-day chart, top products), inventory, orders with date filter, refunds, cashier accounts, customers, shift reports |
| **Store Admin** (business owner) | Store-wide dashboard with per-branch performance, branches, product catalogue, categories, inventory per branch, employees (managers & cashiers), orders, customers, store settings |
| **Platform Admin** | Sees every store on the platform and can block / activate a store |

### Business logic
- **Multi-tenancy:** every API call is scoped to the logged-in user's store; managers and cashiers are further limited to their own branch.
- **Inventory:** stock is tracked per branch. A sale reduces stock and is rejected if stock is too low. A refund puts the items back.
- **Loyalty points:** customers earn 1 point for every ₹100 spent (removed again if the order is refunded).
- **Shift reports:** cashiers open a shift; when they close it they get total orders, cash / card / UPI split, refunds and net sales.
- **Role-based security:** JWT authentication, BCrypt passwords and `@PreAuthorize` checks on every endpoint.

| Store dashboard | Inventory with low-stock alert |
|---|---|
| ![](docs/screenshots/store-dashboard.png) | ![](docs/screenshots/inventory.png) |
| **Receipt** | **Shift report** |
| ![](docs/screenshots/receipt.png) | ![](docs/screenshots/shift-report.png) |

---

## Project structure

```
pos-system/
├── backend/                     Spring Boot REST API
│   ├── pom.xml
│   └── src/main/java/com/sampath/pos/
│       ├── config/              Security config, demo data seeder
│       ├── controller/          REST controllers (13)
│       ├── dto/                 Request records
│       ├── entity/              JPA entities (11 tables)
│       ├── enums/               Roles, payment types, statuses
│       ├── exception/           Global error handling
│       ├── repository/          Spring Data JPA repositories
│       ├── security/            JWT service + filter
│       └── service/             Business logic
├── frontend/                    React + Redux app
│   └── src/
│       ├── api/                 Axios instance with JWT interceptor
│       ├── store/slices/        13 Redux Toolkit slices
│       ├── components/          Layout, charts, receipt, modals
│       └── pages/               auth, cashier, branch, store, admin, shared
└── docs/screenshots/
```

---

## How to run it on your computer

### 1. Install these first
- **Java 17** or newer – https://adoptium.net
- **Maven** – https://maven.apache.org/download.cgi (or use IntelliJ IDEA, which includes it)
- **MySQL 8** – https://dev.mysql.com/downloads/installer/
- **Node.js 18** or newer – https://nodejs.org

### 2. Start the backend
1. Make sure MySQL is running. The app uses user `root` with password `root` by default.
   If your MySQL password is different, open `backend/src/main/resources/application.properties`
   and change `spring.datasource.password`.
2. Open a terminal in the `backend` folder and run:
   ```bash
   mvn spring-boot:run
   ```
   (Or open the `backend` folder in IntelliJ and run `PosApplication`.)
3. The database `pos_db` and all tables are created automatically, and demo data is added.
   The API runs at **http://localhost:8080**.

### 3. Start the frontend
Open a second terminal in the `frontend` folder and run:
```bash
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

### 4. Log in with a demo account
All demo passwords are `password123` (you can also click the buttons on the login page).

| Role | Email |
|---|---|
| Store Admin | owner@pos.com |
| Branch Manager | manager@pos.com |
| Cashier | cashier@pos.com |
| Platform Admin | admin@pos.com |

Or click **Create your store** to sign up as a new business.

### Run the backend test
```bash
cd backend
mvn test
```
The test runs the full flow (login → shift → sale → refund → reports → tenant isolation) on an in-memory database.

---

## API overview

All `/api/**` endpoints need the header `Authorization: Bearer <token>`.

| Module | Endpoints |
|---|---|
| Auth | `POST /auth/signup`, `POST /auth/login` |
| User | `GET /api/users/profile` |
| Store | `GET/PUT /api/stores/my`, `GET /api/admin/stores`, `PATCH /api/admin/stores/{id}/status` |
| Branch | `GET/POST /api/branches`, `GET/PUT/DELETE /api/branches/{id}` |
| Category | `GET/POST /api/categories`, `PUT/DELETE /api/categories/{id}` |
| Product | `GET/POST /api/products?q=`, `GET/PUT/DELETE /api/products/{id}` |
| Inventory | `GET /api/inventory/branch/{id}`, `GET /api/inventory/branch/{id}/low-stock`, `POST /api/inventory`, `DELETE /api/inventory/{id}` |
| Employee | `GET/POST /api/employees`, `GET /api/employees/branch/{id}`, `PUT/DELETE /api/employees/{id}` |
| Customer | `GET/POST /api/customers?q=`, `PUT/DELETE /api/customers/{id}`, `GET /api/customers/{id}/orders` |
| Order | `POST /api/orders`, `GET /api/orders/{id}`, `GET /api/orders/my`, `GET /api/orders/branch/{id}?from=&to=` |
| Refund | `POST /api/refunds`, `GET /api/refunds/branch/{id}` |
| Shift | `POST /api/shifts/start`, `GET /api/shifts/current`, `POST /api/shifts/end`, `GET /api/shifts/my`, `GET /api/shifts/branch/{id}` |
| Analytics | `GET /api/analytics/branch/{id}`, `GET /api/analytics/store` |

---

## Ideas for future work
- Online payments with a payment gateway (Razorpay / Stripe)
- Product image upload to cloud storage
- Barcode scanner support
- Subscription plans for stores
- Docker Compose and cloud deployment

## Author
**Sampath Mulagund** – Full Stack Developer (Java, Spring Boot, React, MySQL)
