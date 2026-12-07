## Database setup

1. Create a free cluster on MongoDB Atlas, add a database user, and allow network access from anywhere.
2. cd server, then npm install
3. Copy .env.example to .env and paste your MONGO_URI (with your database name at the end).
4. npm run seed  (fills the database with demo data)

Demo logins (password for all: 123456):
- Admin: admin@mohalla.pk
- Customer: customer@mohalla.pk
- Provider: provider@mohalla.pk