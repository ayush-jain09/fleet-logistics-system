# 🚀 FleetFlow - Complete Setup for Another PC

## 📋 Prerequisites (Install First)

### 1. Node.js & npm
- Download: https://nodejs.org/ (LTS version)
- Verify: 
  ```
  node --version
  npm --version
  ```

### 2. MongoDB Community Edition
- Download: https://www.mongodb.com/try/download/community
- Install with "Run as Service" option
- Verify:
  ```
  mongod --version
  ```

### 3. MongoDB Compass (Optional but Recommended)
- Download: https://www.mongodb.com/products/compass
- Install and open separately

---

## 🔧 Setup Steps (After Prerequisites)

### Step 1: Extract Project
```
Copy entire "fleetflow-command-main" folder to your PC
```

### Step 2: Navigate to Server Directory
```powershell
cd path\to\fleetflow-command-main\server
```

### Step 3: Install Dependencies
```powershell
npm install
```

### Step 4: Start Server (Choose One)

#### Option A - Automatic (Recommended)
Windows:
```powershell
START_SERVER.bat
```

Mac/Linux:
```bash
bash START_SERVER.sh
chmod +x START_SERVER.sh  # Make executable first
```

#### Option B - Manual
```powershell
npm start
```

---

## ✅ Verify Everything Works

### 1. Check Server Status
Open browser and go to:
```
http://localhost:4000/health
```

**Expected Response:**
```json
{
  "status": "Server running ✅",
  "mongodb": "Connected ✅",
  "timestamp": "2026-02-21T12:30:00.000Z"
}
```

### 2. Check Database
```
http://localhost:4000/api/db-stats
```

**Expected Response:**
```json
{
  "database": "fleetflow",
  "connection": "Connected",
  "collections": {
    "users": 0,
    "vehicles": 0,
    "drivers": 0,
    "trips": 0,
    "maintenance": 0,
    "fuelExpenses": 0
  }
}
```

### 3. Seed Sample Data
In NEW terminal:
```powershell
cd path\to\fleetflow-command-main\server
npm run seed
```

**Expected Response:**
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

---

## 🗄️ MongoDB Compass Connection

1. **Open MongoDB Compass** (installed separately)
2. **Click "New Connection"**
3. **Enter Connection String:**
   ```
   mongodb://localhost:27017
   ```
4. **Click "Connect"**

You'll see:
- Database: `fleetflow`
  - Collections: users, vehicles, drivers, trips, maintenances, fuelexpenses
  - Real-time data updates

---

## 📡 API Endpoints (Test with Postman/Browser)

### Authentication

**Register User:**
```
POST http://localhost:4000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Strong@123",
  "role": "Fleet Manager"
}
```

**Login:**
```
POST http://localhost:4000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Strong@123"
}
```

### Vehicles (CRUD)

**Get All Vehicles:**
```
GET http://localhost:4000/api/vehicles
```

**Create Vehicle:**
```
POST http://localhost:4000/api/vehicles
Content-Type: application/json

{
  "name": "Truck ABC",
  "license_plate": "ABC123",
  "max_capacity": 5000,
  "odometer": 0,
  "acquisition_cost": 500000,
  "status": "Available"
}
```

**Update Vehicle:**
```
PUT http://localhost:4000/api/vehicles/{ID}
Content-Type: application/json

{
  "name": "Truck Updated",
  "status": "On Trip"
}
```

**Delete Vehicle:**
```
DELETE http://localhost:4000/api/vehicles/{ID}
```

### Drivers (CRUD)

**Get All Drivers:**
```
GET http://localhost:4000/api/drivers
```

**Create Driver:**
```
POST http://localhost:4000/api/drivers
Content-Type: application/json

{
  "name": "Rajesh Kumar",
  "license_type": "HCV",
  "license_expiry_date": "2026-12-31",
  "status": "On Duty"
}
```

**Update Driver:**
```
PUT http://localhost:4000/api/drivers/{ID}
Content-Type: application/json

{
  "status": "Off Duty"
}
```

**Delete Driver:**
```
DELETE http://localhost:4000/api/drivers/{ID}
```

### Trips (CRUD)

**Get All Trips:**
```
GET http://localhost:4000/api/trips
```

**Create Trip:**
```
POST http://localhost:4000/api/trips
Content-Type: application/json

{
  "vehicle_id": "{VEHICLE_ID}",
  "driver_id": "{DRIVER_ID}",
  "cargo_weight": 4500,
  "start_odometer": 25000,
  "status": "Dispatched"
}
```

### Maintenance (CRUD)

**Get All Maintenance:**
```
GET http://localhost:4000/api/maintenance
```

**Create Maintenance:**
```
POST http://localhost:4000/api/maintenance
Content-Type: application/json

{
  "vehicle_id": "{VEHICLE_ID}",
  "description": "Oil change needed",
  "resolved": false
}
```

### Fuel Expenses (CRUD)

**Get All Fuel Expenses:**
```
GET http://localhost:4000/api/fuel
```

**Create Fuel Expense:**
```
POST http://localhost:4000/api/fuel
Content-Type: application/json

{
  "vehicle_id": "{VEHICLE_ID}",
  "amount": 3500,
  "liters": 150,
  "date": "2026-02-21",
  "notes": "Filled at main station"
}
```

---

## 🧪 Full Test Workflow

1. **Start Server**
   ```powershell
   npm start
   ```

2. **Seed Database** (in new terminal)
   ```powershell
   npm run seed
   ```

3. **Open Compass**
   - Connect to `mongodb://localhost:27017`
   - See `fleetflow` database with collections

4. **Create Vehicle** (using Postman)
   ```
   POST http://localhost:4000/api/vehicles
   ```

5. **Watch in Compass**
   - New vehicle appears in `vehicles` collection
   - Data updates in real-time

6. **Update Vehicle**
   ```
   PUT http://localhost:4000/api/vehicles/{ID}
   ```

7. **See Changes in Compass**
   - Fields update instantly
   - All CRUD operations reflected

---

## 🔌 Database Schema

### Users
```json
{
  "_id": ObjectId,
  "name": String,
  "email": String (unique),
  "password": String (hashed),
  "role": "Fleet Manager|Dispatcher|Safety Officer|Financial Analyst",
  "created_at": Date
}
```

### Vehicles
```json
{
  "_id": ObjectId,
  "name": String,
  "license_plate": String (unique),
  "max_capacity": Number,
  "odometer": Number,
  "acquisition_cost": Number,
  "status": "Available|On Trip|In Shop|Retired",
  "created_at": Date
}
```

### Drivers
```json
{
  "_id": ObjectId,
  "name": String,
  "license_type": String,
  "license_expiry_date": String,
  "status": "On Duty|Off Duty|Suspended|On Trip",
  "created_at": Date
}
```

### Trips
```json
{
  "_id": ObjectId,
  "vehicle_id": ObjectId (ref Vehicle),
  "driver_id": ObjectId (ref Driver),
  "cargo_weight": Number,
  "start_odometer": Number,
  "end_odometer": Number,
  "status": "Draft|Dispatched|Completed|Cancelled",
  "created_at": Date
}
```

---

## 🚨 Troubleshooting

### MongoDB Won't Start
```powershell
# Check if mongod is installed
where mongod

# Start MongoDB service
net start MongoDB

# Check status
Get-Service MongoDB
```

### Port 4000 Already in Use
```powershell
# Find process on port 4000
netstat -ano | findstr :4000

# Kill process
taskkill /PID {PID} /F
```

### Compass Can't Connect
- Ensure MongoDB is running: `net start MongoDB`
- Connection string: `mongodb://localhost:27017`
- Check Windows Firewall

### npm install Fails
```powershell
# Clear npm cache
npm cache clean --force

# Try again
npm install
```

---

## ✨ Key Features

✅ **Register/Login** with secure bcrypt password hashing
✅ **CRUD Operations** on all entities (Vehicles, Drivers, Trips, Maintenance, Fuel)
✅ **Real-time Database** updates visible in MongoDB Compass
✅ **Health Check** endpoint to verify server status
✅ **Database Stats** endpoint to count collections
✅ **MongoDB** Integrated for persistent storage
✅ **Socket.io** Ready for real-time features

---

## 📞 Quick Help

| Issue | Solution |
|-------|----------|
| Server won't start | Check MongoDB is running: `net start MongoDB` |
| Port 4000 in use | Kill process: `taskkill /PID {PID} /F` |
| npm install fails | Clear cache: `npm cache clean --force` |
| Can't connect to MongoDB | Check mongod service is running |
| Compass connection fails | Verify connection string: `mongodb://localhost:27017` |

---

## 🎯 Next Steps

1. **Install Prerequisites** (Node.js, MongoDB)
2. **Extract Project Files**
3. **Run `npm install`**
4. **Start Server** (use START_SERVER.bat or npm start)
5. **Open MongoDB Compass** and connect
6. **Test APIs** with Postman or Browser
7. **Watch Real-time Updates** in Compass

**Everything is ready to go! Just copy-paste and run.** 🚀

