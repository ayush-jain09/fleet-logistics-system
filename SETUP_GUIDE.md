# 🚀 MongoDB + Compass Setup Guide for FleetFlow

## Complete Setup Steps

### Step 1: Start MongoDB Community Server

**Windows PowerShell (Admin):**
```powershell
# Start MongoDB service
net start MongoDB

# Or verify it's running:
Get-Service MongoDB
```

**Expected Output:**
```
Status   Name               DisplayName
------   ----               -----------
Running  MongoDB            MongoDB
```

### Step 2: Start Node.js Server

```powershell
cd d:\fleetflow-command-main\server
npm install  # Install dependencies
npm start    # Start server on port 4000
```

**Expected Output:**
```
✅ MongoDB connected: mongodb://localhost:27017/fleetflow
🚀 Server running on http://localhost:4000
```

### Step 3: Seed Database with Sample Data

In a NEW terminal:
```powershell
cd d:\fleetflow-command-main\server
npm run seed
```

**Expected Output:**
```
✅ Connected to MongoDB
✅ Sample data seeded successfully!
📊 Database Collections:
   - Users: 4
   - Vehicles: 3
   - Drivers: 3

🔐 Test Credentials:
   Email: manager@fleetflow.com
   Password: Test@123
```

### Step 4: Connect MongoDB Compass

**Open MongoDB Compass Application:**
1. Launch MongoDB Compass (installed separately)
2. Click "New Connection"
3. Enter connection string:
   ```
   mongodb://localhost:27017
   ```
4. Click "Connect"

**You should see:**
- Database: `fleetflow`
  - Collection: `users` (4 documents)
  - Collection: `vehicles` (3 documents)
  - Collection: `drivers` (3 documents)
  - Collection: `trips` (2 documents)
  - Collection: `maintenances` (2 documents)
  - Collection: `fuelexpenses` (2 documents)

### Step 5: Start Frontend App

In a NEW terminal:
```powershell
cd d:\fleetflow-command-main
npm run dev  # Start Vite dev server on port 5173
```

---

## 🔗 API Endpoints to Test

Open browser or Postman:

### Health Check
```
GET http://localhost:4000/health
```
Response:
```json
{
  "status": "Server running ✅",
  "mongodb": "Connected ✅",
  "timestamp": "2026-02-21T10:30:00.000Z"
}
```

### Database Stats
```
GET http://localhost:4000/api/db-stats
```
Response:
```json
{
  "database": "fleetflow",
  "connection": "Connected",
  "collections": {
    "users": 4,
    "vehicles": 3,
    "drivers": 3,
    "trips": 2,
    "maintenance": 2,
    "fuelExpenses": 2
  }
}
```

### Registration
```
POST http://localhost:4000/api/auth/register
Content-Type: application/json

{
  "name": "Your Name",
  "email": "newuser@example.com",
  "password": "Strong@123",
  "role": "Fleet Manager"
}
```

### Login
```
POST http://localhost:4000/api/auth/login
Content-Type: application/json

{
  "email": "manager@fleetflow.com",
  "password": "Test@123"
}
```

---

## 🎨 Full Startup Sequence (in order)

**Terminal 1 - MongoDB:**
```powershell
net start MongoDB
# Keep it running in background
```

**Terminal 2 - Backend Server:**
```powershell
cd d:\fleetflow-command-main\server
npm install
npm start
# Server runs on http://localhost:4000
```

**Terminal 3 - Seed Data (optional):**
```powershell
cd d:\fleetflow-command-main\server
npm run seed
# One-time setup to populate initial data
```

**Terminal 4 - Frontend App:**
```powershell
cd d:\fleetflow-command-main
npm run dev
# App runs on http://localhost:5173
```

**Then:**
- Open MongoDB Compass separately (GUI application)
- Navigate to `http://localhost:5173` in browser

---

## ✅ What's Connected

| Component | Status | Details |
|-----------|--------|---------|
| MongoDB Community | ✅ | Port 27017 |
| MongoDB Compass | ✅ | Direct GUI connection |
| Node.js Server | ✅ | Port 4000, API ready |
| Frontend App | ✅ | Port 5173, connected to API |
| Database | ✅ | `fleetflow` with all collections |
| Authentication | ✅ | Register/Login with bcrypt |

---

## 🧪 Test the Full Flow

1. **Register New User** in app
2. **Watch in Compass** - New user appears in `users` collection
3. **Login** with registered email
4. **Add Vehicle/Driver** - See live updates in Compass
5. **Create Trip** - Data saves to MongoDB instantly

---

## 🔧 Troubleshooting

### MongoDB Won't Start
```powershell
# Check if installed
where mongod

# Install if not found
# Down­load from: https://www.mongodb.com/try/download/community
```

### Port 4000 Already in Use
```powershell
# Find process using port 4000
netstat -ano | findstr :4000

# Kill process (replace PID)
taskkill /PID <PID> /F
```

### Compass Can't Connect
- Make sure MongoDB service is running: `net start MongoDB`
- Try connection string: `mongodb://localhost:27017`
- Check Windows Firewall isn't blocking localhost

---

## 📝 Notes

- Sample credentials from seed: `manager@fleetflow.com` / `Test@123`
- All passwords are hashed with bcrypt
- Database persists in `C:\data\db\` (Windows default)
- Each seed run should include existing data (doesn't clear by default)

