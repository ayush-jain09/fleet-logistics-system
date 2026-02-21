const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'], default: 'Fleet Manager' },
  created_at: { type: Date, default: Date.now }
});

const VehicleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  license_plate: { type: String, unique: true, required: true },
  max_capacity: { type: Number, required: true },
  odometer: { type: Number, default: 0 },
  acquisition_cost: { type: Number, default: 0 },
  status: { type: String, enum: ['Available', 'On Trip', 'In Shop', 'Retired'], default: 'Available' },
  created_at: { type: Date, default: Date.now }
});

const DriverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  license_type: { type: String, required: true },
  license_expiry_date: { type: String, required: true },
  status: { type: String, enum: ['On Duty', 'Off Duty', 'Suspended', 'On Trip'], default: 'On Duty' },
  created_at: { type: Date, default: Date.now }
});

const TripSchema = new mongoose.Schema({
  vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  driver_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver', required: true },
  cargo_weight: { type: Number, required: true },
  start_odometer: { type: Number, required: true },
  end_odometer: { type: Number, default: null },
  status: { type: String, enum: ['Draft', 'Dispatched', 'Completed', 'Cancelled'], default: 'Draft' },
  created_at: { type: Date, default: Date.now }
});

const MaintenanceSchema = new mongoose.Schema({
  vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  description: { type: String, required: true },
  resolved: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now }
});

const FuelExpenseSchema = new mongoose.Schema({
  vehicle_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  amount: { type: Number, required: true },
  liters: { type: Number, required: true },
  date: { type: String, required: true },
  notes: { type: String, default: '' },
  created_at: { type: Date, default: Date.now }
});

module.exports = {
  User: mongoose.model('User', UserSchema),
  Vehicle: mongoose.model('Vehicle', VehicleSchema),
  Driver: mongoose.model('Driver', DriverSchema),
  Trip: mongoose.model('Trip', TripSchema),
  Maintenance: mongoose.model('Maintenance', MaintenanceSchema),
  FuelExpense: mongoose.model('FuelExpense', FuelExpenseSchema)
};
