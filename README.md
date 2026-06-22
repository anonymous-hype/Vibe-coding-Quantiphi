# SubSentry: Subscription Tracker & Renewal Dashboard

SubSentry is a premium, full-stack SaaS-style dashboard application that enables users to easily track their software subscriptions, monitor monthly burn rates, and receive dynamic warning notifications for upcoming renewals.

---

## Folder Structure

```
├── backend/
│   ├── config/              # Database connection configuration
│   │   └── db.js
│   ├── controllers/         # Request handling and HTTP layer
│   │   └── subscriptionController.js
│   ├── middleware/          # Express global error handler
│   │   └── errorHandler.js
│   ├── models/              # Mongoose database models
│   │   └── Subscription.js
│   ├── routes/              # Express API endpoints
│   │   ├── dashboardRoutes.js
│   │   └── subscriptionRoutes.js
│   ├── services/            # Database queries and business operations
│   │   └── subscriptionService.js
│   ├── utils/               # Pure calculation helper functions
│   │   └── calculations.js
│   ├── .env                 # Environment variables (git-ignored)
│   ├── .env.example         # Template configuration for environment vars
│   ├── package.json
│   └── server.js            # Express application entry point
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable UI parts (Form, Table, Chart)
│   │   │   ├── SpendChart.jsx
│   │   │   ├── SubscriptionForm.jsx
│   │   │   └── SubscriptionTable.jsx
│   │   ├── pages/           # Page layouts and views
│   │   │   └── Dashboard.jsx
│   │   ├── services/        # Axios API endpoint calls
│   │   │   └── api.js
│   │   ├── App.jsx          # Root component containing Toast notifications
│   │   ├── index.css        # Global CSS, themes, Google fonts
│   │   └── main.jsx         # React application entry point
│   ├── index.html
│   ├── tailwind.config.js   # Tailwind style extensions
│   ├── postcss.config.js    # PostCSS bundler configuration
│   ├── package.json
│   └── vite.config.js
```

---

## Core Technical Features

1. **Calculations Server-Side:** Monthly equivalent cost, burn rates, days remaining, and upcoming counts are calculated entirely on the server. The frontend only displays these values to preserve business logic integrity.
2. **Optimistic UI Updates:** Pausing or activating a subscription updates the table row styling, total burn rate, and alert count metrics instantly. A background request is dispatched, and changes are reverted if the network call fails.
3. **Interactive Recharts Visualization:** Dynamic Pie and Bar charts render the subscription spending shares and monthly equivalent burn rates.
4. **Responsive Layout & Dark Mode:** Mobile-ready layout with custom scrollbars, animations, and an active Dark/Light mode theme persistence.

---

## Installation & Setup

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (A running local MongoDB instance or a MongoDB Atlas connection string)

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` folder (you can copy `.env.example`):
   ```bash
   cp .env.example .env
   ```
4. Adjust the variables inside `.env`:
   - `PORT`: Server port (default `5000`)
   - `MONGODB_URI`: Your MongoDB connection URL (default `mongodb://127.0.0.1:27017/subscription_tracker`)
   - `NODE_ENV`: Set to `development`
5. Start the backend server in development mode:
   ```bash
   npm run dev
   ```
   *(Runs on http://localhost:5000)*

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *(Runs on http://localhost:5173)*

---

## API Documentation

### Subscriptions

#### 1. Add Subscription
- **Endpoint:** `POST /api/subscriptions`
- **Request Body:**
  ```json
  {
    "serviceName": "Netflix",
    "cost": 15.49,
    "billingCycle": "Monthly",
    "renewalDate": "2026-07-15T00:00:00.000Z"
  }
  ```
- **Response:** `201 Created`
  ```json
  {
    "_id": "651a2c3b4f...",
    "serviceName": "Netflix",
    "cost": 15.49,
    "billingCycle": "Monthly",
    "renewalDate": "2026-07-15T00:00:00.000Z",
    "status": "Active",
    "daysRemaining": 23,
    "createdAt": "2026-06-22T15:00:00.000Z"
  }
  ```

#### 2. Get Subscriptions
- **Endpoint:** `GET /api/subscriptions`
- **Query Parameters:**
  - `search` (string): Filter by service name matching substring (case-insensitive)
  - `status` (string): Filter by status (`Active` or `Paused`)
  - `sortBy` (string): Sort field (`renewalDate`, `cost`, `serviceName`)
  - `sortOrder` (string): Sort order (`asc` or `desc`)
- **Response:** `200 OK`
  ```json
  [
    {
      "_id": "651a2c3b4f...",
      "serviceName": "Netflix",
      "cost": 15.49,
      "billingCycle": "Monthly",
      "renewalDate": "2026-07-15T00:00:00.000Z",
      "status": "Active",
      "daysRemaining": 23
    }
  ]
  ```

#### 3. Toggle Subscription Status
- **Endpoint:** `PATCH /api/subscriptions/:id/toggle`
- **Response:** `200 OK`
  ```json
  {
    "_id": "651a2c3b4f...",
    "serviceName": "Netflix",
    "status": "Paused",
    "daysRemaining": 23
  }
  ```

---

### Dashboard Metrics

#### 1. Get Summary Metrics
- **Endpoint:** `GET /api/dashboard/metrics`
- **Response:** `200 OK`
  ```json
  {
    "totalMonthlyBurnRate": 15.49,
    "upcomingRenewalsCount": 0
  }
  ```

---

## Running Backend Unit Tests

A comprehensive test suite using Jest is included to verify the server-side calculation rules:
```bash
cd backend
npm run test
```