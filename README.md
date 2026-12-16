# Mohalla Services

A MERN web application where customers can find, book, track, and review local service providers such as plumbers and electricians.

## Live

- Website:[mohalla-services.vercel.app](https://mohalla-services.vercel.app)
- API: [mohalla-services-production.up.railway.app/api/health](https://mohalla-services-production.up.railway.app/api/health)
- GitHub: https://github.com/hafsabatool18/mohalla-services

## Demo Logins

Password for all accounts: `123456`

- Admin: admin@mohalla.pk
- Customer: customer@mohalla.pk
- Provider: provider@mohalla.pk

The free Railway server may go to sleep after a period of inactivity. The first request may take up to a minute to respond.

## Tech Stack

React (Vite), React Router, Axios, React Hot Toast, plain CSS (custom stylesheet), Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcrypt, Cloudinary, Railway, and Vercel.

## User Roles

- Customer
- Provider
- Admin

Customers and Providers are both types of users, but they have different responsibilities and features.

## Project Structure

- `client` – React frontend
- `server` – Backend, including controllers, routes, models, middleware, utilities, and seed files
- `docs` – API documentation and testing documentation

## Running the Project Locally

1. Open the `server` folder and run `npm install`. Copy `.env.example` to `.env` and provide your `MONGO_URI` and `JWT_SECRET`.
2. In the `server` folder, run `npm run seed` to insert demo data. Then run `npm run dev`. To seed the shared `mohalla` database, use:
   `node seed/seed.js --shared`
3. Open the `client` folder and run `npm install`. Copy `.env.example` to `.env` and set:

   - `VITE_API_URL=http://localhost:5000/api`
   - `VITE_USE_MOCK=false`

   Then run `npm run dev`.

## Environment Variables

**Server:**

`PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `EMAIL_*`, and optional `BREVO_API_KEY`.

**Client:**

`VITE_API_URL`, `VITE_USE_MOCK`.

## Documentation

- API documentation: `docs/API.md`
- Testing documentation: `docs/TESTING.md`

## Team

| Name             | Roll No.        | Github Username     |
| ---------------- | --------------- | ------------------- |
| Hafsa Batool     | 003552/BSSE/F24 | hafsabatool18       |
| Milhan Khaliq    | 002748/BSSE/F24 | MilhanKhaliq912-lab |
| Kousar Sajjad    | 004051/BSSE/F24 | kousar-006          |
| Syeda Dua Zainab | 003136/BSSE/F24 | syedadua1526-hub    |
