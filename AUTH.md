# Authentication in Fika

Fika uses its own email + password login with **JSON Web Tokens (JWT)**, following the CS 409 Authentication Devlab.

## How it works

1. **Register / Login** – the client sends email and password to `/api/auth/register` or `/api/auth/login`.
2. The server checks the password with **bcrypt** (only the hash is stored) and returns a signed **JWT**.
3. The client stores the token and sends it on every request as `Authorization: Bearer <token>`.
4. The **`auth` middleware** verifies the token on every private route. No or bad token → `401`.
5. The **`ownsApplication` middleware** checks that the application in the URL belongs to the signed-in user. Someone else’s data → `403`.

## Devlab checklist

| Devlab item | Where |
| --- | --- |
| Register | `POST /api/auth/register` – email format, name, password ≥ 8 characters |
| Login | `POST /api/auth/login` – same error for unknown email and wrong password |
| Logout | Client deletes the token (`AuthContext.logout`); JWTs are stateless |
| Password hashing | `bcryptjs`, 10 salt rounds |
| Token management | JWT, 1 day, or 7 days with “Keep me signed in”; `GET /api/auth/me` checks the token when the app loads |
| Password reset | `PUT /api/auth/password` – change password while signed in (needs the current password) |
| Access control | `middleware/auth.js` (401) and `middleware/ownsApplication.js` (403); every query is scoped to `req.userId` |
| Rate limiting | `middleware/rateLimit.js` – 20 sign-in attempts per 15 minutes per IP → `429` |
| Secrets in ENV | `JWT_SECRET` and `DATABASE_URL` come from `server/.env`; the server refuses to start without `JWT_SECRET` |

## Frontend

- **Session vs local storage**: “Keep me signed in” saves the token in `localStorage` (stays signed in until it expires); otherwise in `sessionStorage` (signed out when the tab closes).
- Before showing the board, the app checks that a token exists, has not expired, and is accepted by `/api/auth/me`. Otherwise the user is sent to the sign-in page.
- Any `401` from the API signs the user out and shows “Your session has expired”. A `403` shows an error but keeps the user signed in.

## Uploaded files

Files are no longer served from a public `/uploads` folder. They are downloaded through
`GET /api/applications/:appId/documents/:docId/download`, which requires the owner’s token.

## Setup

```bash
cd server
cp .env.example .env   # then fill in DATABASE_URL and a long random JWT_SECRET
npm install
npm run dev
```
