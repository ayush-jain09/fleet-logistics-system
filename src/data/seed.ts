import { Vehicle, Driver, Trip, MaintenanceLog, FuelExpense } from '@/types/fleet';

export const seedVehicles: Vehicle[] = [
  { id: 'v1', name: 'Truck Alpha', license_plate: 'ABC-1234', max_capacity: 10000, odometer: 50000, acquisition_cost: 85000, status: 'On Trip' },
  { id: 'v2', name: 'Van Beta', license_plate: 'DEF-5678', max_capacity: 3000, odometer: 25000, acquisition_cost: 42000, status: 'Available' },
  { id: 'v3', name: 'Truck Gamma', license_plate: 'GHI-9012', max_capacity: 8000, odometer: 75000, acquisition_cost: 95000, status: 'In Shop' },
];

export const seedDrivers: Driver[] = [
  { id: 'd1', name: 'John Carter', license_type: 'CDL Class A', license_expiry_date: '2027-06-15', status: 'On Trip' },
  { id: 'd2', name: 'Sarah Miller', license_type: 'CDL Class B', license_expiry_date: '2024-01-15', status: 'On Duty' },
  { id: 'd3', name: 'Mike Johnson', license_type: 'CDL Class A', license_expiry_date: '2026-12-01', status: 'Suspended' },
];

export const seedTrips: Trip[] = [
  { id: 't1', vehicle_id: 'v1', driver_id: 'd1', cargo_weight: 5000, start_odometer: 50000, end_odometer: null, status: 'Dispatched', created_at: '2025-02-15T08:00:00Z' },
  { id: 't2', vehicle_id: 'v2', driver_id: 'd2', cargo_weight: 1000, start_odometer: 25000, end_odometer: null, status: 'Draft', created_at: '2025-02-18T10:00:00Z' },
];

export const seedMaintenanceLogs: MaintenanceLog[] = [
  { id: 'm1', vehicle_id: 'v3', description: 'Engine overhaul and transmission repair', cost: 2500, date: '2025-02-10', resolved: false },
];

export const seedFuelExpenses: FuelExpense[] = [
  { id: 'f1', vehicle_id: 'v1', type: 'Fuel', liters: 200, cost: 400, date: '2025-02-12' },
  { id: 'f2', vehicle_id: 'v2', type: 'Fuel', liters: 100, cost: 200, date: '2025-02-14' },
  { id: 'f3', vehicle_id: 'v1', type: 'Maintenance', liters: null, cost: 350, date: '2025-02-08' },
];
