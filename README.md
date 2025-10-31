# Freshfood - Fullstack Demo

This repository is a small fullstack upgrade of the original static Freshfood landing page.

What I added:

- Node.js + Express server (`server.js`) that serves the static frontend and exposes simple APIs:
  - GET `/api/menu` - returns menu from `data/menu.json`
  - POST `/api/orders` - accepts orders (writes to `data/orders.json`)
  - GET `/api/orders` - list saved orders (for demo/admin)
- `package.json` with start script
- Frontend cart system (already present) now posts orders to the server

How to run (Windows PowerShell):

1. Install dependencies:

```powershell
cd "c:\Users\lenovo\Downloads\responsive-animate-food-landing-page\responsive-animate-food-landing-page-main"
npm install
```

2. Start the server:

```powershell
npm start
```

3. Open the site in your browser: `http://localhost:3000`

Notes:

- Orders are stored in `data/orders.json`.
- This is a demo/prototype: for production, use a proper database, secure input validation, and payment integration.
- To run with auto-reload during development, install `nodemon` globally and run `npm run dev`.

Next steps you may want:

- Replace hard-coded menu HTML with client-side fetch from `/api/menu` and render dynamically.
- Add product images into cart items.
- Add authentication / admin page to view orders.
- Add payment integration (Stripe, Razorpay, etc.).
