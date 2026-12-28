# Frontend - React (Vite)

Pages: Login, Create account, Student Dashboard, Student Registration,
Course Management, Marks Management. JWT is stored in `localStorage`
(`sms_token`) and sent as `Authorization: Bearer <token>` by the Axios
interceptor in `src/api/axiosClient.js`; a 401 clears the session and
redirects to login. All API calls go through the API Gateway on port 8080
(Vite dev proxy forwards `/api`).

Run: `npm install && npm run dev` -> http://localhost:5173
Build: `npm run build`
