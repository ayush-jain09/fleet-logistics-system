Mock backend server for FleetFlow (used for hackathon/demo)

Quick start:

1. Open a terminal in `server/`:

   ```bash
   cd server
   npm install
   npm start
   ```

2. Server runs on port 4000 by default and exposes:
   - `GET /api/vehicles`
   - `POST /api/vehicles`
   - `PUT /api/vehicles/:id`
   - `DELETE /api/vehicles/:id`

3. The server also starts a Socket.IO endpoint and emits `vehicle.created`, `vehicle.updated`, `vehicle.deleted` and `initial.vehicles` events.

Integrate frontend by pointing `VITE_API_BASE_URL` to `http://localhost:4000`.
