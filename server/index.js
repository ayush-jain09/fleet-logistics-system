require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { User, Vehicle, Driver, Trip, Maintenance, FuelExpense } = require('./models');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:8081', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fleetflow';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected:', MONGODB_URI))
  .catch(err => console.error('❌ MongoDB connection error:', err.message));


// Health Check Endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'Server running ✅',
    mongodb: mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Disconnected ❌',
    timestamp: new Date().toISOString()
  });
});

// Database Stats Endpoint
app.get('/api/db-stats', async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const vehicleCount = await Vehicle.countDocuments();
    const driverCount = await Driver.countDocuments();
    const tripCount = await Trip.countDocuments();
    const maintenanceCount = await Maintenance.countDocuments();
    const fuelExpenseCount = await FuelExpense.countDocuments();

    res.json({
      database: 'fleetflow',
      connection: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
      collections: {
        users: userCount,
        vehicles: vehicleCount,
        drivers: driverCount,
        trips: tripCount,
        maintenance: maintenanceCount,
        fuelExpenses: fuelExpenseCount
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Auth Endpoints
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const user = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role
    });

    await user.save();

    res.status(201).json({
      message: 'User registered successfully',
      user: { id: user._id, email: user.email, name: user.name, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Return user data and token (simple token - in production use JWT)
    res.json({
      user: { id: user._id, email: user.email, name: user.name, role: user.role },
      token: `token_${user._id}_${Date.now()}`,
      expiresIn: 3600 // 1 hour
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Vehicles
app.get('/api/vehicles', async (req, res) => {
  try {
    const vehicles = await Vehicle.find();
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/vehicles', async (req, res) => {
  try {
    const v = new Vehicle(req.body);
    await v.save();
    io.emit('vehicle.created', v);
    res.status(201).json(v);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/vehicles/:id', async (req, res) => {
  try {
    const v = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!v) return res.status(404).json({ message: 'Not found' });
    io.emit('vehicle.updated', v);
    res.json(v);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/vehicles/:id', async (req, res) => {
  try {
    const v = await Vehicle.findByIdAndDelete(req.params.id);
    if (!v) return res.status(404).json({ message: 'Not found' });
    io.emit('vehicle.deleted', { id: req.params.id });
    res.status(204).end();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Drivers
app.get('/api/drivers', async (req, res) => {
  try {
    const drivers = await Driver.find();
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/drivers', async (req, res) => {
  try {
    const d = new Driver(req.body);
    await d.save();
    io.emit('driver.created', d);
    res.status(201).json(d);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/drivers/:id', async (req, res) => {
  try {
    const d = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!d) return res.status(404).json({ message: 'Not found' });
    io.emit('driver.updated', d);
    res.json(d);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/drivers/:id', async (req, res) => {
  try {
    const d = await Driver.findByIdAndDelete(req.params.id);
    if (!d) return res.status(404).json({ message: 'Not found' });
    io.emit('driver.deleted', { id: req.params.id });
    res.status(204).end();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Trips
app.get('/api/trips', async (req, res) => {
  try {
    const trips = await Trip.find();
    res.json(trips);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.post('/api/trips', async (req, res) => {
  try {
    const t = new Trip(req.body);
    await t.save();
    io.emit('trip.created', t);
    res.status(201).json(t);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.put('/api/trips/:id', async (req, res) => {
  try {
    const t = await Trip.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!t) return res.status(404).json({ message: 'Not found' });
    io.emit('trip.updated', t);
    res.json(t);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Maintenance
app.get('/api/maintenance', async (req, res) => {
  try {
    const logs = await Maintenance.find();
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/maintenance', async (req, res) => {
  try {
    const m = new Maintenance(req.body);
    await m.save();
    if (!m.resolved) {
      await Vehicle.findByIdAndUpdate(m.vehicle_id, { status: 'In Shop' });
    }
    io.emit('maintenance.created', m);
    res.status(201).json(m);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/maintenance/:id', async (req, res) => {
  try {
    const m = await Maintenance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!m) return res.status(404).json({ message: 'Not found' });
    if (m.resolved) {
      const otherUnresolved = await Maintenance.countDocuments({ vehicle_id: m.vehicle_id, resolved: false, _id: { $ne: m._id } });
      if (otherUnresolved === 0) {
        await Vehicle.findByIdAndUpdate(m.vehicle_id, { status: 'Available' });
      }
    }
    io.emit('maintenance.updated', m);
    res.json(m);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Fuel Expenses
app.get('/api/fuel', async (req, res) => {
  try {
    const expenses = await FuelExpense.find();
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/fuel', async (req, res) => {
  try {
    const f = new FuelExpense(req.body);
    await f.save();
    io.emit('fuel.created', f);
    res.status(201).json(f);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Socket.io
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
