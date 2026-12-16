# RELOVO – Used Products Marketplace

**Tagline:** *Good things deserve another life.*

RELOVO is a full-stack second-hand products marketplace built with **React (TypeScript)**, **NestJS**, and **MongoDB Atlas (Mongoose)**. It connects buyers and sellers with structured, category-specific **Condition Passports**, offer/counteroffer negotiation, product-linked messaging, wishlists, seller reviews, and an administrative moderation console.

---

## Project Objectives

- Provide a trustworthy, transparent marketplace for buying and selling pre-owned goods.
- Standardize item condition disclosures using dynamic **Condition Passports** tailored to each product category (Electronics, Vehicles, Furniture, Clothing, Books & Media, Home Appliances, Sports & Outdoors).
- Support end-to-end buyer-seller workflows: search/filtering, wishlists, offers & counteroffers, product-linked chat, and eligible-buyer seller reviews.
- Enforce role-based access control and content moderation via a dedicated Admin Console.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, React Router DOM, Axios, Lucide React, Recharts, Responsive CSS (`design-system.css`).
- **Backend:** Node.js, NestJS 12, Mongoose, Passport JWT, `bcrypt`, `class-validator`, `class-transformer`, Multer.
- **Database:** MongoDB Atlas.

---

## Three-Person Backend Module Division

The NestJS backend (`backend/src/modules/`) is organized into **three independent ownership modules**:

1. **Module 1 — Authentication & User Management** (`backend/src/modules/auth-users/`)
   - **Modules:** `AuthModule`, `UsersModule`
   - **Responsibilities:** Registration, login, `bcrypt` password hashing, JWT strategy & guards, user roles (`user` | `admin`), user account status (`active` | `suspended` | `banned`), and profile management.
2. **Module 2 — Marketplace & Buyer-Seller Interactions** (`backend/src/modules/marketplace/`)
   - **Modules:** `CategoriesModule`, `ProductsModule`, `WishlistModule`, `OffersModule`, `MessagesModule`, `ReviewsModule`
   - **Responsibilities:** Product CRUD, multi-image uploads, dynamic Condition Passports, search/filtering/sorting/pagination, wishlists, offers & counteroffers with negotiation history, participant-restricted product-linked messaging, and eligible-buyer seller reviews.
3. **Module 3 — Administration & Platform Management** (`backend/src/modules/administration/`)
   - **Modules:** `ReportsModule`, `AnalyticsModule`, `AdminModule`
   - **Responsibilities:** User & product moderation, report submission and resolution, user/admin dashboard summaries, and MongoDB aggregation analytics.

---

## Project Structure

```text
fs project/
├── .env.example
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── common/                 # Guards, decorators, filters, middleware, pipes
│       └── modules/
│           ├── auth-users/         # Module 1: Auth & Users
│           ├── marketplace/        # Module 2: Categories, Products, Wishlist, Offers, Messages, Reviews
│           └── administration/     # Module 3: Reports, Analytics, Admin
└── frontend/
    ├── .env.example
    ├── package.json
    └── src/
        ├── components/             # Shared layouts, ProductCard, ProtectedRoute, StateViews
        ├── context/                # AuthContext, ToastContext
        ├── pages/                  # public/, user/, admin/
        ├── services/               # Centralized Axios API client
        ├── styles/                 # Design system CSS
        └── types/                  # TypeScript interfaces
```

---

## MongoDB Atlas & Environment Setup

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), add a database user, and whitelist your IP address.
2. Copy `backend/.env.example` to `backend/.env` and set your real Atlas connection string and JWT secret:

```env
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR_CLUSTER.mongodb.net/relovo?retryWrites=true&w=majority
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

3. Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Running Locally

### Backend (NestJS)

```bash
cd backend
npm install
npm run build
npm run start:dev
```

The API runs at `http://localhost:5000/api`. Uploaded product images are served from `http://localhost:5000/uploads`.

### Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## API Overview

| Group | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| **Users** | `GET /api/users/profile`, `PATCH /api/users/profile`, `GET /api/users/:id` |
| **Categories** | `GET /api/categories`, `GET /api/categories/:slug` |
| **Products** | `POST /api/products`, `POST /api/products/upload`, `GET /api/products`, `GET /api/products/my`, `GET /api/products/:id`, `PATCH /api/products/:id`, `DELETE /api/products/:id` |
| **Wishlist** | `POST /api/wishlist/:productId`, `GET /api/wishlist`, `DELETE /api/wishlist/:productId` |
| **Offers** | `POST /api/offers`, `GET /api/offers/sent`, `GET /api/offers/received`, `PATCH /api/offers/:id/respond` |
| **Messages** | `GET /api/messages/conversations`, `POST /api/messages`, `GET /api/messages/:conversationId` |
| **Reviews** | `POST /api/reviews`, `GET /api/reviews/seller/:sellerId` |
| **Reports** | `POST /api/reports`, `GET /api/admin/reports`, `PATCH /api/admin/reports/:id` |
| **Analytics & Admin** | `GET /api/analytics/my-dashboard`, `GET /api/admin/dashboard`, `GET /api/admin/analytics`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/status`, `GET /api/admin/products`, `PATCH /api/admin/products/:id/status` |

---

## Testing & Verification

- **Backend compilation:** `cd backend && npm run build`
- **Backend unit tests:** `cd backend && npm test`
- **Frontend production build:** `cd frontend && npm run build`
