# Sirie Parfum 🌸

> A world-class luxury perfume e-commerce store built with React 18, TypeScript, Vite, Tailwind CSS, Zustand & Supabase.

---

## 🚀 Quick Start

### Prerequisites
- Node.js **20+** — [Download here](https://nodejs.org)
- npm 10+ (comes with Node 20)

### Local Setup (Windows / Mac / Linux)

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/sirie-parfum-online-store.git
cd sirie-parfum-online-store

# 2. Install
npm install

# 3. Environment
cp .env.example .env
# Open .env and fill in your Supabase URL + anon key
# (Leave blank to run in MOCK MODE with sample data — no Supabase needed!)

# 4. Start dev server
npm run dev
# → Opens http://localhost:8080
```

### Windows Troubleshooting
```powershell
# If 'node' not found, add Node to PATH:
# 1. Press Win+R → sysdm.cpl → Advanced → Environment Variables
# 2. Edit "Path" (User) → New → paste your Node folder path
# 3. Restart terminal

# If EPERM errors:
cd project-folder
rmdir /s /q node_modules
npm cache clean --force
npm install --legacy-peer-deps
```

---

## 🔧 Build & Deploy

```bash
# Type-check + production build
npm run build

# Preview production build locally
npm run preview

# Run tests
npm test
```

### Deploy to Vercel (recommended)

```bash
npm i -g vercel
vercel

# Set env vars:
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY
vercel --prod
```

### Deploy to Netlify

```bash
# Build command:  npm run build
# Publish dir:    dist
# public/_redirects handles SPA routing automatically
```

---

## 🗄️ Supabase Setup (optional)

1. Create project at [supabase.com](https://supabase.com)
2. Run `supabase/migrations/0001_initial.sql` in the SQL Editor
3. Copy Project URL + Anon Key into `.env`
4. Without Supabase, the store runs fully in **mock mode** with sample products

---

## ✅ Feature Checklist

| Feature | Status |
|---|---|
| Homepage hero + animations | ✅ |
| Product listing with filters | ✅ |
| Product detail with image zoom | ✅ |
| Persistent cart (localStorage) | ✅ |
| Cart drawer (slide-in) | ✅ |
| Free shipping progress bar | ✅ |
| Checkout with form validation | ✅ |
| Order confirmation page | ✅ |
| Auth (sign in / sign up) | ✅ |
| SEO meta tags + JSON-LD | ✅ |
| Mobile responsive | ✅ |
| Lazy loading + code splitting | ✅ |
| Trust badges + urgency timers | ✅ |
| Scent note pyramid | ✅ |
| Product filtering + sorting | ✅ |

---

## 📁 Project Structure

```
src/
├── components/     # Navbar, CartDrawer, ProductCard, Footer…
├── pages/          # Index, Products, ProductDetail, Cart, Checkout…
├── hooks/          # useProducts, useAuth
├── store/          # cartStore (Zustand)
├── types/          # TypeScript interfaces
├── lib/            # utils, formatPrice
└── integrations/   # Supabase client
```

---

## 🎨 Brand

- **Fonts:** Cormorant Garamond (headings) + Jost (body)
- **Colors:** Cream `#F5F0E8` · Gold `#B8964E` · Ink `#1A1410`
- **Theme:** Luxury editorial — inspired by Chanel & Jo Malone

---

Made with ❤️ for Sirie Parfum
