# ReWear — Clothing Exchange & Swap Marketplace
## Detailed Project Report

**Submitted by:** Divyansh Vishwakarma
**Live Demo:** https://rewear-bay-ten.vercel.app
**Source Code:** https://github.com/divyanshvishwa/rewear
**Backend API:** https://rewear-backend-donm.onrender.com

---

## 1. Executive Summary

**ReWear** is a full-stack, real-time clothing exchange and swap marketplace built for the Indian fashion-resale market. It enables users to list pre-loved clothing items and swap them with other users either through direct item-for-item exchanges or a points-based redemption system. The platform addresses the growing problem of fast-fashion waste while making sustainable fashion affordable and accessible.

The application is a complete MERN-stack product featuring authentication, image management, real-time chat, in-app notifications, dispute reporting, and a full administrative dashboard for content moderation.

---

## 2. Problem Statement

The Indian fashion industry generates over **7.8 million tonnes of textile waste annually**, while consumers spend significantly on garments they wear only a handful of times. Existing resale platforms primarily focus on monetary transactions, which excludes price-sensitive users and contradicts the circular-economy principle. There is no popular Indian platform that combines:

- Direct item-for-item swapping
- A neutral points currency for asymmetric trades
- Real-time peer communication
- Community trust and moderation tools

**ReWear** is built to fill this gap.

---

## 3. Objectives

1. Enable users to **list, browse and search** pre-owned clothing items efficiently.
2. Provide two parallel transaction models — **direct swap** and **points-based redemption**.
3. Deliver a **real-time chat** experience between traders before they commit to a swap.
4. Build a **trust layer** through ratings, reports, online-status indicators and admin moderation.
5. Provide a **modern, mobile-first UI** that feels closer to a consumer-grade app than a class project.
6. Ship a **fully deployed, publicly accessible** product — not just a localhost demo.

---

## 4. Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Frontend | **React 18 + Vite** | Fastest dev experience, modern bundler |
| Styling | **Tailwind CSS** | Utility-first, rapid responsive design |
| State | **Zustand** | Lightweight global store, no boilerplate |
| Routing | **react-router-dom v6** | Standard SPA routing |
| Realtime | **Socket.IO client** | Chat + presence + notifications |
| Backend | **Node.js + Express** | Familiar, fast, large ecosystem |
| Database | **MongoDB (Atlas)** | Flexible schema for varied listings |
| ODM | **Mongoose** | Schema validation + middleware |
| Auth | **JWT + bcrypt** | Stateless, industry standard |
| Realtime server | **Socket.IO** | Bidirectional events |
| Media | **Cloudinary** (optional) | Image CDN with transformations |
| Hosting (FE) | **Vercel** | Zero-config Vite deploys, edge CDN |
| Hosting (BE) | **Render** | Free Node host with auto-deploy |
| DB Hosting | **MongoDB Atlas (M0)** | Free managed cluster |

---

## 5. System Architecture

```
┌─────────────────────────┐         HTTPS / WSS         ┌────────────────────────────┐
│   React SPA (Vercel)    │ ◀──────────────────────────▶│  Express + Socket.IO       │
│   - Pages, Components   │   REST  /api/*              │  (Render)                  │
│   - Zustand stores      │   WebSocket events          │  - Routes & Controllers    │
│   - Socket client       │                             │  - Middleware (JWT, CORS)  │
└─────────────────────────┘                             │  - Socket gateway          │
                                                        └────────────┬───────────────┘
                                                                     │ Mongoose
                                                                     ▼
                                                          ┌─────────────────────────┐
                                                          │   MongoDB Atlas (M0)    │
                                                          │   - users, listings,    │
                                                          │     swaps, messages,    │
                                                          │     reports, notifs     │
                                                          └─────────────────────────┘
```

The frontend is a single-page React application served from Vercel's global edge network. It communicates with the backend through a versioned REST API for stateful operations and a Socket.IO connection for real-time events (chat, notifications, online status). The backend is a stateless Node.js process on Render that connects to a MongoDB Atlas cluster. JWTs are issued at login and verified on every protected request and on every socket handshake.

---

## 6. Core Features

### 6.1 Authentication & Profiles
- Email/password registration with bcrypt hashing (10 salt rounds)
- JWT-based session with 7-day expiry
- Editable profiles: avatar, bio, city, sizes, style preferences
- Public profile pages with listing portfolio and rating
- Online / last-seen indicators powered by Socket.IO presence

### 6.2 Listings
- Create / edit / delete clothing listings
- Multi-image upload (Cloudinary or direct URL)
- Rich metadata: category, size, condition, brand, color, tags, swap-value (INR)
- "Recently viewed" tracking per user
- Wishlist / favourites with one-tap toggle
- Search + multi-facet filter (category, size, condition, brand, price range)

### 6.3 Swap Engine
- **Direct swap**: offer one of your listings for another user's listing
- **Points swap**: redeem a listing using earned ReWear points
- Four states: `pending → accepted → completed / cancelled`
- Acceptance auto-marks both listings as reserved
- Completion releases points and updates both users' transaction history

### 6.4 Real-time Chat
- 1-to-1 conversations attached to each swap negotiation
- Message persistence in MongoDB
- Typing indicators, online status, unread counts
- Push of new messages to recipient without page reload via Socket.IO rooms

### 6.5 Notifications
- In-app notification center for: new swap offers, status changes, new messages, admin actions
- Real-time delivery + persistence so unseen items survive refresh
- Unread badge in navbar

### 6.6 Reporting & Moderation
- Users can report listings or other users with a reason + description
- Admin dashboard surfaces all reports with status `open → reviewed → actioned → resolved`
- Admins can hide listings, ban users and dismiss false reports

### 6.7 Admin Panel
- Dedicated `/admin` route gated by `role === "admin"` claim
- Dashboards: KPI cards (total users, listings, swaps, reports), recent activity
- CRUD tables for users, listings, swaps, reports
- Bulk-action toolbar

### 6.8 UX Polish
- Skeleton loaders on every async surface
- Toast notifications via `react-hot-toast`
- Empty states with illustration + call-to-action
- Mobile-first responsive layouts on every page
- Sticky filter sidebar on desktop, drawer on mobile

---

## 7. Data Model (Highlights)

```
User       { name, email, passwordHash, avatar, city, sizes[], points,
             isOnline, lastSeen, role, ratingAvg, recentlyViewed[] }

Listing    { owner, title, description, category, size, condition, brand,
             color, tags[], images[], swapValue, status, views, likes[] }

Swap       { requester, recipient, requesterListing, recipientListing,
             type: "direct"|"points", status, conversation, history[] }

Conversation { participants[], lastMessage, lastMessageAt, swap }

Message    { conversation, sender, body, readBy[], createdAt }

Report     { reporter, target, targetType, reason, description,
             status: open|reviewed|dismissed|actioned|resolved }

Notification { user, type, payload, read, createdAt }
```

---

## 8. API Surface (Summary)

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Issue JWT |
| GET  | `/api/users/me` | Current profile |
| PUT  | `/api/users/me` | Update profile |
| GET  | `/api/listings` | Browse + filters |
| POST | `/api/listings` | Create listing |
| GET  | `/api/listings/:id` | Detail + view tracking |
| POST | `/api/swaps` | Open swap request |
| PATCH| `/api/swaps/:id` | Accept / reject / complete |
| GET  | `/api/messages/:conversationId` | Fetch messages |
| POST | `/api/messages` | Send message |
| GET  | `/api/notifications` | List user notifications |
| POST | `/api/reports` | File a report |
| GET  | `/api/admin/*` | Admin-only resources |

Socket.IO events: `message:new`, `message:typing`, `notification:new`, `user:online`, `user:offline`.

---

## 9. Security

- Passwords hashed with **bcrypt** (10 rounds).
- All mutating routes guarded by JWT middleware.
- Role-based access on admin routes.
- CORS locked to the deployed frontend origin.
- Sensitive secrets (`JWT_SECRET`, DB URI, Cloudinary keys) stored as platform-level environment variables, never committed.
- Input validation via Mongoose schemas and Express validators.
- MongoDB injection mitigated by `mongoose`'s typed casting.

---

## 10. Deployment Pipeline

1. **Source** — GitHub `divyanshvishwa/rewear` (single repo, `frontend/` and `backend/` folders).
2. **Backend** — Render auto-deploys from `main` branch; build `npm install`, start `npm start`.
3. **Frontend** — Vercel auto-deploys from `main`; framework `Vite`, root `frontend/`.
4. **Database** — MongoDB Atlas M0 cluster (Mumbai region), seeded with 5 demo users + 12 curated listings.
5. **Environment variables** — `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (backend); `VITE_API_URL`, `VITE_SOCKET_URL` (frontend).
6. **CI** — Every `git push main` triggers fresh builds on both platforms.

---

## 11. Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@rewear.io` | `Admin@123` |
| User  | `aarav@rewear.io` | `Password@1` |
| User  | `ishaan@rewear.io` | `Password@1` |
| User  | `mira@rewear.io` | `Password@1` |
| User  | `kabir@rewear.io` | `Password@1` |

---

## 12. Challenges & Solutions

| Challenge | Solution |
|---|---|
| `VersionError` on `User.recentlyViewed` under concurrent views | Replaced `findById + save` with atomic `User.updateOne($pull/$push)` |
| Report status enum mismatch between FE and BE | Extended enum to `['open','reviewed','dismissed','actioned','resolved']` |
| Chat header blank on refresh | Added `populate('participants')` before sending `getMessages` response |
| Admin layout cramped on wide screens | Switched from `max-w-7xl` container to full-width padded grid with `min-w-0` cells |
| Broken Unsplash image IDs in seed | HEAD-request verified every image ID; swapped 4 broken ones |
| CORS blocked production frontend | Set `CLIENT_URL` env var on Render after Vercel URL was known |

---

## 13. Future Roadmap

- Phone OTP login (MSG91 / Twilio)
- Razorpay / UPI integration for paid-points top-ups
- Recommendation engine based on style tags and viewing history
- PWA install + offline browsing of saved listings
- ML-based image-quality and category auto-detection
- Public REST API for third-party fashion blogs

---

## 14. Conclusion

ReWear demonstrates an end-to-end, production-grade MERN application with real-time features, role-based authorisation, third-party media integration and a fully automated deployment pipeline. Beyond fulfilling the academic requirement, the project is a working consumer product that could be shared with real users today.

---

**Thank you for reviewing the project.**
