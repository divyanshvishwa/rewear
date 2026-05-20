# ReWear – Clothing Exchange & Swap Marketplace

A production-ready full-stack web app for sustainable clothing swaps.

> **Stack:** React + Vite + Tailwind + ShadCN-style UI + Zustand + Socket.io · Node + Express + MongoDB + JWT + Cloudinary

---

## 📁 Monorepo Layout

```
rewear/
├── backend/     # Node.js + Express + MongoDB + Socket.io
├── frontend/    # React + Vite + Tailwind
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)
- Cloudinary account (free tier works)

### 1. Clone & install

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` in **both** `backend/` and `frontend/`.

**backend/.env**
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/rewear
JWT_SECRET=replace-with-long-random-string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
```

**frontend/.env**
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Seed sample data (optional)
```bash
cd backend && npm run seed
```
Default admin: `admin@rewear.io` / `Admin@123`

### 4. Run dev servers
```bash
# Terminal 1
cd backend && npm run dev
# Terminal 2
cd frontend && npm run dev
```

App: <http://localhost:5173>  ·  API: <http://localhost:5000/api>

---

## 🧩 Features

- **Auth:** Register / login / forgot+reset password / JWT / role-based (user/admin) / persistent session
- **Listings:** Multi-image upload (Cloudinary), brand, size, condition, color, material, tags, swap value, status
- **Swaps:** Request, accept, reject, cancel, complete · value-balancing suggestions
- **Realtime chat:** Socket.io rooms · typing indicator · seen status · image attachments
- **Location matching:** City + geo distance filtering
- **Wishlist, recently viewed, trending, recommended swaps**
- **Notifications:** persisted + realtime toasts
- **Admin panel:** dashboard analytics, user mgmt, listing moderation, report handling
- **Security:** Helmet · CORS · rate limit · mongo-sanitize · XSS clean · bcrypt · JWT
- **UI:** Tailwind + ShadCN-style components, Framer Motion, dark/light mode, fully responsive

---

## 🛰 Deployment

### Frontend → Vercel
- Root: `frontend/`
- Build: `npm run build`
- Output: `dist`
- Env: `VITE_API_URL`, `VITE_SOCKET_URL`

### Backend → Render
- Root: `backend/`
- Build: `npm install`
- Start: `npm start`
- Env: all backend `.env` vars + `CLIENT_URL` = your Vercel URL

---

## 📚 API Overview

| Module        | Base path              |
| ------------- | ---------------------- |
| Auth          | `/api/auth`            |
| Users         | `/api/users`           |
| Listings      | `/api/listings`        |
| Swaps         | `/api/swaps`           |
| Messages      | `/api/messages`        |
| Notifications | `/api/notifications`   |
| Reports       | `/api/reports`         |
| Admin         | `/api/admin`           |

Each module follows REST conventions. See `backend/src/routes/` for full route definitions.

---

## 🪪 License
MIT
