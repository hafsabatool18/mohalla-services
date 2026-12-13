# Mohalla Services

MERN web app jahan customers apne ilaqe ke plumber, electrician jaise service providers dhoond kar book karte, track karte aur rate karte hain.

## Live

- Website: `<Vercel ka address>`
- API: `<Render ka address>/api/health`
- GitHub: https://github.com/hafsabatool18/mohalla-services

## Demo logins (password sab ka 123456)

- Admin: admin@mohalla.pk
- Customer: customer@mohalla.pk
- Provider: provider@mohalla.pk

Render ka free server idle rehne par so jata hai, pehli request mein ek minute lag sakta hai.

## Tech stack

React (Vite), React Router, Axios, React Hot Toast, plain CSS (custom stylesheet), Node.js, Express, MongoDB Atlas aur Mongoose, JWT aur bcrypt, Cloudinary, Render aur Vercel.

## Roles

Customer, Provider, Admin. Customer aur Provider dono user ki qismein hain.

## Folders

client (React), server (controllers, routes, models, middleware, utils, seed), docs (API aur testing).

## Local par chalana

1. server folder mein npm install, .env.example ko .env banao aur MONGO_URI, JWT_SECRET bharo.
2. server mein npm run seed (demo data), phir npm run dev. Shared database "mohalla" par seed ke liye: `node seed/seed.js --shared`
3. client folder mein npm install, .env.example ko .env banao (VITE_API_URL=http://localhost:5000/api, VITE_USE_MOCK=false), phir npm run dev.

## Environment variables

Server: PORT, NODE_ENV, MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, EMAIL_* aur BREVO_API_KEY (optional).

Client: VITE_API_URL, VITE_USE_MOCK.

## Docs

API ki list: docs/API.md. Testing: docs/TESTING.md.

## Team

<4 naam, roll number, GitHub username>