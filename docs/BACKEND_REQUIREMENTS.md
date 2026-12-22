# Backend requirements for the Auth screens

Base URL comes from `VITE_API_BASE_URL` (default `/api`). All bodies are JSON.
Paths can be changed in `src/features/auth/api/endpoints.js`.

## Endpoints

| Method | Path | Body | Success response |
|---|---|---|---|
| POST | `/auth/register` | `role` (`"user"` for regular registration), `fullName`, `email`, `password` | `201` — either `{ accessToken, user }` (signed in) **or** `{ status: "pending", message }` |
| POST | `/auth/login` | `email`, `password` | `200 { accessToken, user: { id, fullName, email, role } }` |
| GET | `/auth/me` | — (Bearer token) | `200 { user: { id, fullName, email, role } }` or the user object directly |
| POST | `/auth/forgot-password` | `email` | `200` always (even if the email is unknown) |
| POST | `/auth/reset-password` | `token`, `password` | `200` |

- `user.role` may be `"user"`, `"doctor"`, or `"consultant"` (case-insensitive). Regular registration sends `"user"`; existing professional accounts keep their current role.
- The reset email must link to: `<WEB_URL>/reset-password?token=<token>`.

## Error format (please use consistently)

```json
{ "message": "human readable", "code": "INVALID_CREDENTIALS", "errors": { "email": "Already registered" } }
```
`errors` may also be an array: `[{ "field": "email", "message": "..." }]`. Field names must match the request body.

| Situation | Status | `code` |
|---|---|---|
| Wrong email/password | 401 | `INVALID_CREDENTIALS` |
| Account awaiting approval | 403 | `ACCOUNT_PENDING` |
| Account locked | 403 | `ACCOUNT_LOCKED` |
| Email already registered | 409 | `EMAIL_EXISTS` (+ `errors.email`) |
| License number already used / invalid fields | 422 (or 400) | — (+ `errors.<field>`) |
| Too many attempts | 429 | `RATE_LIMITED` |
| Reset token invalid | 400 | `TOKEN_INVALID` |
| Reset token expired | 400 | `TOKEN_EXPIRED` |
| Expired/invalid access token on protected calls | 401 | — (UI signs the user out) |

## Also needed / to confirm
1. **CORS** for the web origin (or use the Vite proxy in dev).
2. **Consultant approval flow**: does a consultant need admin approval? (UI handles both.)
3. Password policy: UI enforces ≥ 8 chars with a letter and a number — backend should enforce the same.
4. Token strategy: UI currently stores `accessToken` in localStorage. A refresh-token / httpOnly-cookie flow would be safer; tell us if you provide one.
5. Rate limiting on login and forgot-password.
