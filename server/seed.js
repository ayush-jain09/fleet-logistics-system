require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { User, Vehicle, Driver, Trip, Maintenance, FuelExpense } = require('./models');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fleetflow';

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data (optional - comment out if you want to keep data)
    // await User.deleteMany({});
    // await Vehicle.deleteMany({});
    // await Driver.deleteMany({});
    // await Trip.deleteMany({});
    // await Maintenance.deleteMany({});
    // await FuelExpense.deleteMany({});

    // Create sample users
    const hashedPassword = await bcrypt.hash('Test@123', 10);
    
    const users = await User.insertMany([
      {
        name: 'Alex Thompson',
        email: 'manager@fleetflow.com',
        password: hashedPassword,
        role: 'Fleet Manager'
      },
      {
        name: 'Emma Davis',
        email: 'dispatcher@fleetflow.com',
        password: hashedPassword,
        role: 'Dispatcher'
      },
      {
        name: 'Robert Chen',
        email: 'safety@fleetflow.com',
        password: hashedPassword,
        role: 'Safety Officer'
      },
      {
        name: 'Lisa Wong',
        email: 'analyst@fleetflow.com',
        password: hashedPassword,
        role: 'Financial Analyst'
      }
    ], { ordered: false }).catch(() => []);

    // Create sample vehicles
    const vehicles = await Vehicle.insertMany([
      {
        name: 'Truck 001',
        license_plate: 'TR001',
        max_capacity: 5000,
        odometer: 25000,
        acquisition_cost: 450000,
        status: 'Available'
      },
      {
        name: 'Truck 002',
        license_plate: 'TR002',
        max_capacity: 5000,
        odometer: 18500,
        acquisition_cost: 450000,
        status: 'Available'
      },
      {
        name: 'Van 001',
        license_plate: 'VN001',
        max_capacity: 2500,
        odometer: 12300,
        acquisition_cost: 180000,
        status: 'On Trip'
      }
    ], { ordered: false }).catch(() => []);

    // Create sample drivers
    const drivers = await Driver.insertMany([
      {
        name: 'John Smith',
        license_type: 'HCV',
        license_expiry_date: '2026-12-31',
        status: 'On Duty'
      },
      {
        name: 'Maria Garcia',
        license_type: 'HCV',
        license_expiry_date: '2025-08-15',
        status: 'Off Duty'
      },
      {
        name: 'Kumar Patel',
        license_type: 'MCV',
        license_expiry_date: '2026-03-20',
        status: 'On Duty'
      }
    ], { ordered: false }).catch(() => []);

    // Create sample trips
    if (vehicles.length && drivers.length) {
      await Trip.insertMany([
        {
          vehicle_id: vehicles[0]?._id,
          driver_id: drivers[0]?._id,
          cargo_weight: 4500,
          start_odometer: 25000,
          end_odometer: 25150,
          status: 'Completed'
        },
        {
          vehicle_id: vehicles[2]?._id,
          driver_id: drivers[1]?._id,
          cargo_weight: 2100,
          start_odometer: 12300,
          status: 'Dispatched'
        }
      ], { ordered: false }).catch(() => []);
    }

    // Create sample maintenance records
    if (vehicles.length) {
      await Maintenance.insertMany([
        {
          vehicle_id: vehicles[0]?._id,
          description: 'Oil change and filter replacement',
          resolved: true
        },
        {
          vehicle_id: vehicles[1]?._id,
          description: 'Brake pad inspection needed',
          resolved: false
        }
      ], { ordered: false }).catch(() => []);
    }

    // Create sample fuel expenses
    if (vehicles.length) {
      await FuelExpense.insertMany([
        {
          vehicle_id: vehicles[0]?._id,
          amount: 3500,
          liters: 150,
          date: new Date().toISOString().split('T')[0],
          notes: 'Filled at main station'
        },
        {
          vehicle_id: vehicles[1]?._id,
          amount: 3200,
          liters: 140,
          date: new Date().toISOString().split('T')[0],
          notes: 'Filled at partner station'
        }
      ], { ordered: false }).catch(() => []);
    }

    console.log('✅ Sample data seeded successfully!');
    console.log('📊 Database Collections:');
    console.log(`   - Users: ${users.length}`);
    console.log(`   - Vehicles: ${vehicles.length}`);
    console.log(`   - Drivers: ${drivers.length}`);
    console.log('\n🔐 Test Credentials:');
    console.log('   Email: manager@fleetflow.com');
    console.log('   Password: Test@123');

    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  } catch (err) {
    console.error('❌ Error seeding database:', err.message);
    process.exit(1);
  }
}

seedDatabase();
