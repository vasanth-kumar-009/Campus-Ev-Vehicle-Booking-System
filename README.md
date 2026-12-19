# Campus EV Booking System

Students and staff can book electric vehicle rides across campus and track their driver on a map. Drivers manage ride requests, while administrators oversee the fleet and student wallets.

## Features

| Role | What you can do |
| --- | --- |
| Student | Estimate fares, request wallet credit, book rides, and track pickups |
| Staff | Book and track fare-free rides |
| Driver | Go online, respond to ride requests, and complete trips |
| Admin | Approve accounts, assign vehicles, review bookings, and manage wallet requests |

New staff and driver accounts need admin approval before their first login.

## Tech stack

- **Frontend** — HTML, CSS, JavaScript, Leaflet, and OpenStreetMap
- **Backend** — Node.js, Express, MongoDB, and Mongoose

## Local setup

Install **Node.js 22.13 or later** and start MongoDB locally, or use a MongoDB Atlas cluster.

### 1. Clone and install

```bash
git clone https://github.com/vasanth-kumar-009/Campus-Ev-Vehicle-Booking-System.git
cd Campus-Ev-Vehicle-Booking-System
npm ci --prefix backend
cp backend/.env.example backend/.env
```

### 2. Configure the backend

Edit `backend/.env` using the [example settings](backend/.env.example).

- **`MONGODB_URI`** — Keep the local default or enter your Atlas connection string.
- **`JWT_SECRET`** — Generate a random value with the command below.
- **`ADMIN_EMAIL` and `ADMIN_PASSWORD`** — Set both before startup to create the first admin account.

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Keep `backend/.env` private.

### 3. Start the app

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000). The [health endpoint](http://localhost:3000/api/health) shows whether MongoDB is connected.

## Tests

Run `npm test` from the repository root. Integration tests run only when `MONGODB_TEST_URI` is set. **Use a disposable database** because the suite drops it.
