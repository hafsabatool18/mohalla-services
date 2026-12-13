# Mohalla Services API

Base URL (local): http://localhost:5000/api

Base URL (live): <Render ka address>/api

Response: { success: true, data } ya { success: false, message }

Protected routes ke liye header:
Authorization: Bearer <token>

## Auth

| Method | Path                        | Access    | What it does                                      |
| ------ | --------------------------- | --------- | ------------------------------------------------- |
| POST   | /auth/register              | Public    | Create a customer account, returns token and user |
| POST   | /auth/login                 | Public    | Log in, returns token and user                    |
| GET    | /auth/me                    | Logged in | Current user                                      |
| PUT    | /auth/profile               | Logged in | Update name and phone                             |
| POST   | /auth/forgot-password       | Public    | Send a password reset link                        |
| POST   | /auth/reset-password/:token | Public    | Set a new password                                |

## Users

| Method | Path              | Access | What it does                           |
| ------ | ----------------- | ------ | -------------------------------------- |
| GET    | /users            | Admin  | List users (query: role, search, page) |
| PATCH  | /users/:id/status | Admin  | Activate or deactivate a user          |

## Categories and Cities

The same three routes exist for /categories and /cities.

| Method | Path                   | Access | What it does                           |
| ------ | ---------------------- | ------ | -------------------------------------- |
| GET    | /categories            | Public | Active items (admin can add ?all=true) |
| POST   | /categories            | Admin  | Add an item                            |
| PATCH  | /categories/:id/status | Admin  | Activate or deactivate                 |

## Providers

| Method | Path                   | Access   | What it does                                                          |
| ------ | ---------------------- | -------- | --------------------------------------------------------------------- |
| GET    | /providers             | Public   | Search approved providers (query: category, city, search, sort, page) |
| GET    | /providers/:id         | Public   | One approved provider                                                 |
| POST   | /providers/register    | Public   | Register a provider (multipart form with cnicImage)                   |
| GET    | /providers/me          | Provider | Own profile                                                           |
| PUT    | /providers/me          | Provider | Edit own profile                                                      |
| PUT    | /providers/me/resubmit | Provider | Send a rejected profile again                                         |
| GET    | /providers/admin/list  | Admin    | Providers by status (query: status)                                   |
| PATCH  | /providers/:id/approve | Admin    | Approve a provider                                                    |
| PATCH  | /providers/:id/reject  | Admin    | Reject with a reason                                                  |

## Bookings

| Method | Path                 | Access                      | What it does                                        |
| ------ | -------------------- | --------------------------- | --------------------------------------------------- |
| POST   | /bookings            | Customer                    | Create a booking                                    |
| GET    | /bookings/my         | Customer                    | Own bookings (query: status)                        |
| GET    | /bookings/provider   | Provider                    | Bookings of the provider (query: status)            |
| GET    | /bookings/:id        | Customer, provider or admin | One booking with history                            |
| PATCH  | /bookings/:id/status | Customer or provider        | Change the status (rules are checked on the server) |
| GET    | /bookings/admin/all  | Admin                       | All bookings (query: status, city, from, to)        |

## Reviews

| Method | Path                          | Access    | What it does                  |
| ------ | ----------------------------- | --------- | ----------------------------- |
| POST   | /reviews                      | Customer  | Review a confirmed booking    |
| GET    | /reviews/provider/:providerId | Public    | Reviews of a provider         |
| GET    | /reviews/booking/:bookingId   | Logged in | Review of a booking (or null) |
| GET    | /reviews/admin/all            | Admin     | All reviews                   |
| DELETE | /reviews/:id                  | Admin     | Delete a review               |

## Complaints

| Method | Path            | Access               | What it does                      |
| ------ | --------------- | -------------------- | --------------------------------- |
| POST   | /complaints     | Customer or provider | File a complaint                  |
| GET    | /complaints/my  | Logged in            | Own complaints                    |
| GET    | /complaints     | Admin                | All complaints (query: status)    |
| PATCH  | /complaints/:id | Admin                | Update status and resolution note |

## Notifications and Stats

| Method | Path                        | Access    | What it does                   |
| ------ | --------------------------- | --------- | ------------------------------ |
| GET    | /notifications              | Logged in | Own notifications              |
| GET    | /notifications/unread-count | Logged in | Number of unread notifications |
| PATCH  | /notifications/:id/read     | Logged in | Mark one as read               |
| PATCH  | /notifications/read-all     | Logged in | Mark all as read               |
| GET    | /admin/stats                | Admin     | Dashboard numbers              |
