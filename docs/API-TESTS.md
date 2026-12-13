# API tests (Thunder Client)

Each row is one request tested in Thunder Client. For every row, save one screenshot that shows the method and URL, the Authorization header (if any), the body (if any), the status code and the response. Save screenshots in `docs/screenshots/api/` using the file name in the last column.

Before testing: run `npm run seed` and `npm run dev` in the server folder. Login first to get a token, then use the header `Authorization: Bearer <token>`.

| ID | Tester | Request | Token of | Expected status and result | Screenshot file |
| --- | --- | --- | --- | --- | --- |
| A01 | Member 1 | POST /auth/register (new email) | none | 201, token and user, no password | a01-register-201.png |
| A02 | Member 1 | POST /auth/register (same email again) | none | 409, Email already registered | a02-register-duplicate-409.png |
| A03 | Member 1 | POST /auth/login (customer@mohalla.pk) | none | 200, token in data | a03-login-200.png |
| A04 | Member 1 | GET /auth/me without a header | none | 401, Please login first | a04-me-no-token-401.png |
| A05 | Member 1 | GET /users | customer | 403, not allowed | a05-users-customer-403.png |
| A06 | Member 2 | GET /providers | none | 200, list without CNIC fields | a06-providers-200.png |
| A07 | Member 2 | POST /providers/register (form data with cnicImage) | none | 201, token and user | a07-provider-register-201.png |
| A08 | Member 2 | POST /providers/register with a PDF file | none | 400, Only JPG or PNG images are allowed | a08-provider-pdf-400.png |
| A09 | Member 2 | PATCH /providers/:id/approve | admin | 200, status approved | a09-provider-approve-200.png |
| A10 | Member 2 | GET /providers/me | customer | 403, not allowed | a10-provider-me-customer-403.png |
| A11 | Member 3 | POST /bookings with a past date | customer | 400, Please choose a future date | a11-booking-past-400.png |
| A12 | Member 3 | POST /bookings with a future date | customer | 201, status pending | a12-booking-create-201.png |
| A13 | Member 3 | PATCH /bookings/:id/status accepted | customer | 400, Cannot change booking | a13-booking-invalid-400.png |
| A14 | Member 3 | PATCH /bookings/:id/status accepted | provider | 200, status accepted | a14-booking-accept-200.png |
| A15 | Member 3 | GET /bookings/:id | another provider | 403, This is not your booking | a15-booking-other-403.png |
| A16 | Member 4 | POST /reviews on a confirmed booking | customer | 201, review created | a16-review-create-201.png |
| A17 | Member 4 | POST /reviews on the same booking again | customer | 409, already reviewed | a17-review-duplicate-409.png |
| A18 | Member 4 | PATCH /complaints/:id resolved with an empty note | admin | 400, resolution note required | a18-complaint-no-note-400.png |
| A19 | Member 4 | GET /admin/stats | admin | 200, all numbers | a19-stats-200.png |
| A20 | Member 4 | PATCH /notifications/read-all | provider | 200, message | a20-notifications-read-all-200.png |

Also save one screenshot of `npm run smoke` showing all checks PASS and `0 failed`, as `smoke-test.png`.