import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { Vehicle, Driver, Trip, MaintenanceLog, FuelExpense } from '@/types/fleet';
import { seedVehicles, seedDrivers, seedTrips, seedMaintenanceLogs, seedFuelExpenses } from '@/data/seed';
import api from '@/lib/api';
import { io } from 'socket.io-client';

interface FleetContextType {
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  maintenanceLogs: MaintenanceLog[];
  fuelExpenses: FuelExpense[];
  addVehicle: (v: Omit<Vehicle, 'id'>) => { success: boolean; error?: string };
  updateVehicle: (id: string, data: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;
  addDriver: (d: Omit<Driver, 'id'>) => void;
  updateDriver: (id: string, data: Partial<Driver>) => void;
  deleteDriver: (id: string) => void;
  createTrip: (data: { vehicle_id: string; driver_id: string; cargo_weight: number; start_odometer: number }) => { success: boolean; error?: string };
  dispatchTrip: (id: string) => { success: boolean; error?: string };
  completeTrip: (id: string, endOdometer: number) => { success: boolean; error?: string };
  cancelTrip: (id: string) => void;
  addMaintenanceLog: (m: Omit<MaintenanceLog, 'id'>) => void;
  resolveMaintenanceLog: (id: string) => void;
  addFuelExpense: (f: Omit<FuelExpense, 'id'>) => void;
}

const FleetContext = createContext<FleetContextType | null>(null);

export const useFleet = () => {
  const ctx = useContext(FleetContext);
  if (!ctx) throw new Error('useFleet must be used within FleetProvider');
  return ctx;
};

export const FleetProvider = ({ children }: { children: ReactNode }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>(seedVehicles);
  const [drivers, setDrivers] = useState<Driver[]>(seedDrivers);
  const [trips, setTrips] = useState<Trip[]>(seedTrips);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>(seedMaintenanceLogs);
  const [fuelExpenses, setFuelExpenses] = useState<FuelExpense[]>(seedFuelExpenses);

  const addVehicle = useCallback((v: Omit<Vehicle, 'id'>) => {
    if (vehicles.some(x => x.license_plate === v.license_plate)) {
      return { success: false, error: 'License plate already exists' };
    }
    const newV: Vehicle = { ...v, id: crypto.randomUUID() } as Vehicle;
    setVehicles(prev => [...prev, newV]);
    // optimistic: try persist, revert on failure
    api.post('/api/vehicles', newV).catch(() => {
      setVehicles(prev => prev.filter(x => x.id !== newV.id));
    });
    return { success: true };
  }, [vehicles]);

  const updateVehicle = useCallback((id: string, data: Partial<Vehicle>) => {
    // optimistic update
    setVehicles(prev => prev.map(v => v.id === id ? { ...v, ...data } : v));
    api.put(`/api/vehicles/${id}`, data).catch(() => {
      // on failure, refetch list
      api.get('/api/vehicles').then(res => setVehicles(res)).catch(() => {});
    });
  }, []);

  const deleteVehicle = useCallback((id: string) => {
    const before = vehicles;
    setVehicles(prev => prev.filter(v => v.id !== id));
    api.del(`/api/vehicles/${id}`).catch(() => {
      // revert
      setVehicles(before);
    });
  }, [vehicles]);

  // Sync with backend + realtime
  useEffect(() => {
    let mounted = true;
    // fetch authoritative list
    api.get<Vehicle[]>('/api/vehicles').then(res => {
      if (mounted && Array.isArray(res)) setVehicles(res);
    }).catch(() => {});

    const socketUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';
    const socket = io(socketUrl);
    socket.on('initial.vehicles', (vs) => { if (mounted) setVehicles(vs); });
    socket.on('vehicle.created', (v) => setVehicles(prev => {
      if (prev.find(x => x.id === v.id)) return prev;
      return [...prev, v];
    }));
    socket.on('vehicle.updated', (v) => setVehicles(prev => prev.map(x => x.id === v.id ? v : x)));
    socket.on('vehicle.deleted', ({ id }) => setVehicles(prev => prev.filter(x => x.id !== id)));

    return () => { mounted = false; socket.disconnect(); };
  }, []);

  const addDriver = useCallback((d: Omit<Driver, 'id'>) => {
    setDrivers(prev => [...prev, { ...d, id: crypto.randomUUID() }]);
  }, []);

  const updateDriver = useCallback((id: string, data: Partial<Driver>) => {
    setDrivers(prev => prev.map(d => d.id === id ? { ...d, ...data } : d));
  }, []);

  const deleteDriver = useCallback((id: string) => {
    setDrivers(prev => prev.filter(d => d.id !== id));
  }, []);

  const createTrip = useCallback((data: { vehicle_id: string; driver_id: string; cargo_weight: number; start_odometer: number }) => {
    const vehicle = vehicles.find(v => v.id === data.vehicle_id);
    const driver = drivers.find(d => d.id === data.driver_id);
    if (!vehicle) return { success: false, error: 'Vehicle not found' };
    if (!driver) return { success: false, error: 'Driver not found' };
    if (vehicle.status !== 'Available') return { success: false, error: `Vehicle is currently "${vehicle.status}"` };
    if (driver.status !== 'On Duty') return { success: false, error: `Driver is currently "${driver.status}"` };
    const today = new Date().toISOString().split('T')[0];
    if (driver.license_expiry_date < today) return { success: false, error: 'Driver license has expired' };
    if (data.cargo_weight > vehicle.max_capacity) return { success: false, error: `Cargo weight (${data.cargo_weight} kg) exceeds vehicle capacity (${vehicle.max_capacity} kg)` };

    const trip: Trip = { id: crypto.randomUUID(), ...data, end_odometer: null, status: 'Draft', created_at: new Date().toISOString() };
    setTrips(prev => [...prev, trip]);
    return { success: true };
  }, [vehicles, drivers]);

  const dispatchTrip = useCallback((id: string) => {
    const trip = trips.find(t => t.id === id);
    if (!trip || trip.status !== 'Draft') return { success: false, error: 'Trip cannot be dispatched' };
    const vehicle = vehicles.find(v => v.id === trip.vehicle_id);
    const driver = drivers.find(d => d.id === trip.driver_id);
    if (!vehicle || vehicle.status !== 'Available') return { success: false, error: 'Vehicle is no longer available' };
    if (!driver || driver.status !== 'On Duty') return { success: false, error: 'Driver is no longer on duty' };
    const today = new Date().toISOString().split('T')[0];
    if (driver.license_expiry_date < today) return { success: false, error: 'Driver license has expired' };

    setTrips(prev => prev.map(t => t.id === id ? { ...t, status: 'Dispatched' as const } : t));
    setVehicles(prev => prev.map(v => v.id === trip.vehicle_id ? { ...v, status: 'On Trip' as const } : v));
    setDrivers(prev => prev.map(d => d.id === trip.driver_id ? { ...d, status: 'On Trip' as const } : d));
    return { success: true };
  }, [trips, vehicles, drivers]);

  const completeTrip = useCallback((id: string, endOdometer: number) => {
    const trip = trips.find(t => t.id === id);
    if (!trip || trip.status !== 'Dispatched') return { success: false, error: 'Trip cannot be completed' };
    if (endOdometer <= trip.start_odometer) return { success: false, error: 'End odometer must be greater than start odometer' };

    setTrips(prev => prev.map(t => t.id === id ? { ...t, status: 'Completed' as const, end_odometer: endOdometer } : t));
    setVehicles(prev => prev.map(v => v.id === trip.vehicle_id ? { ...v, status: 'Available' as const, odometer: endOdometer } : v));
    setDrivers(prev => prev.map(d => d.id === trip.driver_id ? { ...d, status: 'On Duty' as const } : d));
    return { success: true };
  }, [trips]);

  const cancelTrip = useCallback((id: string) => {
    const trip = trips.find(t => t.id === id);
    if (!trip) return;
    if (trip.status === 'Dispatched') {
      setVehicles(prev => prev.map(v => v.id === trip.vehicle_id ? { ...v, status: 'Available' as const } : v));
      setDrivers(prev => prev.map(d => d.id === trip.driver_id ? { ...d, status: 'On Duty' as const } : d));
    }
    setTrips(prev => prev.map(t => t.id === id ? { ...t, status: 'Cancelled' as const } : t));
  }, [trips]);

  const addMaintenanceLog = useCallback((m: Omit<MaintenanceLog, 'id'>) => {
    setMaintenanceLogs(prev => [...prev, { ...m, id: crypto.randomUUID() }]);
    if (!m.resolved) {
      setVehicles(prev => prev.map(v => v.id === m.vehicle_id ? { ...v, status: 'In Shop' as const } : v));
    }
  }, []);

  const resolveMaintenanceLog = useCallback((id: string) => {
    let vehicleId = '';
    setMaintenanceLogs(prev => {
      const log = prev.find(m => m.id === id);
      if (log) vehicleId = log.vehicle_id;
      return prev.map(m => m.id === id ? { ...m, resolved: true } : m);
    });
    setMaintenanceLogs(prev => {
      const otherUnresolved = prev.filter(m => m.vehicle_id === vehicleId && m.id !== id && !m.resolved);
      if (otherUnresolved.length === 0 && vehicleId) {
        setVehicles(vPrev => vPrev.map(v => v.id === vehicleId ? { ...v, status: 'Available' as const } : v));
      }
      return prev;
    });
  }, []);

  const addFuelExpense = useCallback((f: Omit<FuelExpense, 'id'>) => {
    setFuelExpenses(prev => [...prev, { ...f, id: crypto.randomUUID() }]);
  }, []);

  return (
    <FleetContext.Provider value={{
      vehicles, drivers, trips, maintenanceLogs, fuelExpenses,
      addVehicle, updateVehicle, deleteVehicle,
      addDriver, updateDriver, deleteDriver,
      createTrip, dispatchTrip, completeTrip, cancelTrip,
      addMaintenanceLog, resolveMaintenanceLog,
      addFuelExpense,
    }}>
      {children}
    </FleetContext.Provider>
  );
};
