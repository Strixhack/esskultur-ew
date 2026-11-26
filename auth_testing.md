# Auth Testing Playbook — Esskultur EW Admin

## Credentials
See /app/memory/test_credentials.md for the current admin email/password.

## Step 1: MongoDB verification
```
mongosh
use test_database
db.users.find({role: "admin"}).pretty()
db.users.findOne({role: "admin"}, {password_hash: 1})
```
Verify: bcrypt hash starts with `$2b$`; unique index on users.email; index on login_attempts.identifier.

## Step 2: API testing
```
API_URL=$(grep REACT_APP_BACKEND_URL /app/frontend/.env | cut -d '=' -f2)
curl -c cookies.txt -X POST "$API_URL/api/auth/login" -H "Content-Type: application/json" -d '{"email":"<admin-email>","password":"<admin-password>"}'
cat cookies.txt
curl -b cookies.txt "$API_URL/api/auth/me"
curl -b cookies.txt "$API_URL/api/quotes"
curl -X GET "$API_URL/api/quotes"   # must return 401
```
Login returns the admin user object and sets `access_token` + `refresh_token` httpOnly cookies.
`/me` and `/quotes` succeed with the cookie jar; `/quotes` without auth returns 401.

## Step 3: Brute force
5 failed logins with a wrong password lock the account for 15 minutes (429).
Successful login clears the counter.
