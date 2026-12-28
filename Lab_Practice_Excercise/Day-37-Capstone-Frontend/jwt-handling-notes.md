# JWT Handling in the Frontend

## What this project does
- On login/register, the token and `{username, role}` are saved to
  `localStorage` keys `sms_token` / `sms_user`
  (`src/context/AuthContext.jsx`).
- An Axios request interceptor (`src/api/axiosClient.js`) adds
  `Authorization: Bearer <token>` to every API call.
- A response interceptor treats **401** as "session expired": it clears
  storage and redirects to `/login`. **403** is shown as an error
  message (logged in, but role too low).
- `ProtectedRoute` redirects unauthenticated users to `/login`; buttons
  for write/delete are hidden by role (`canWrite`, `isAdmin`) - but the
  backend re-checks every request, so hiding buttons is UX, not security.
- Logout clears storage; the JWT itself expires after 24h
  (`JWT_EXPIRATION_MS`).

## Trade-off to explain in evaluation
`localStorage` is simple and works for this capstone, but any XSS bug
could read the token. A production system would prefer an
`httpOnly`, `Secure`, `SameSite` cookie issued by the backend (token
not readable from JavaScript) plus CSRF protection. The gateway/API
contract here (Bearer header) would stay the same for non-browser clients.
