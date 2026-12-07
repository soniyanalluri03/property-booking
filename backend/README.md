# stayluxe FastAPI Backend

Backend matched to the uploaded stayluxe React frontend. It provides PostgreSQL persistence, JWT role-based access, customer OTP login, hotel/room/inventory management, booking calculations, coupons, banners, reviews, uploads, dashboard metrics, and Swagger documentation.

## 1. PostgreSQL

```sql
CREATE DATABASE stayluxe_db;
```

## 2. Setup (Windows)

```bat
cd stayluxe_backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
alembic revision --autogenerate -m "initial schema"
alembic upgrade head
python -m app.scripts.create_admin
uvicorn app.main:app --reload --port 8000
```

Open `http://localhost:8000/docs`.

## 3. Frontend configuration

Create `stayluxe_frontend-main/.env`:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

Use this Axios client:

```js
import axios from "axios";
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

## Main endpoints

- `POST /api/v1/auth/login`, `/auth/otp/request`, `/auth/otp/verify`
- `GET|POST|PATCH|DELETE /api/v1/hotels`
- `POST /api/v1/hotels/{hotel_id}/rooms`
- `GET|PUT /api/v1/inventory/{room_type_id}`
- `POST /api/v1/bookings`, `GET /bookings/my`, admin booking list/status
- `GET|POST|PUT|DELETE /api/v1/promotions/coupons`
- `GET|POST|DELETE /api/v1/promotions/banners`
- `GET|POST|PATCH /api/v1/reviews`
- `POST /api/v1/uploads/image`
- `GET /api/v1/dashboard/summary`, `/dashboard/earnings`

Development OTP defaults to `123456`; remove `OTP_BYPASS_CODE` and connect an SMS provider before production.
