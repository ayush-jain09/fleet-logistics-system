import { useState } from 'react';
import { useFleet } from '@/contexts/FleetContext';
import { Trip } from '@/types/fleet';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatusBadge } from '@/components/StatusBadge';
import { useToast } from '@/hooks/use-toast';
import { Plus, Play, CheckCircle, XCircle } from 'lucide-react';

const Trips = () => {
  const { vehicles, drivers, trips, createTrip, dispatchTrip, completeTrip, cancelTrip } = useFleet();
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [endOdometer, setEndOdometer] = useState(0);
  const [form, setForm] = useState({ vehicle_id: '', driver_id: '', cargo_weight: 0 });

  const availableVehicles = vehicles.filter(v => v.status === 'Available');
  const availableDrivers = drivers.filter(d => d.status === 'On Duty');
  const getVehicleName = (id: string) => vehicles.find(v => v.id === id)?.name || 'Unknown';
  const getDriverName = (id: string) => drivers.find(d => d.id === id)?.name || 'Unknown';

  const handleCreate = () => {
    const vehicle = vehicles.find(v => v.id === form.vehicle_id);
    if (!vehicle) { toast({ title: 'Please select a vehicle', variant: 'destructive' }); return; }
    const result = createTrip({ ...form, start_odometer: vehicle.odometer });
    if (!result.success) { toast({ title: 'Validation Error', description: result.error, variant: 'destructive' }); return; }
    toast({ title: 'Trip created as Draft' });
    setCreateOpen(false);
    setForm({ vehicle_id: '', driver_id: '', cargo_weight: 0 });
  };

  const handleDispatch = (id: string) => {
    const result = dispatchTrip(id);
    if (!result.success) { toast({ title: 'Cannot Dispatch', description: result.error, variant: 'destructive' }); return; }
    toast({ title: 'Trip dispatched' });
  };

  const openComplete = (trip: Trip) => {
    setSelectedTrip(trip);
    setEndOdometer(trip.start_odometer + 100);
    setCompleteOpen(true);
  };

  const handleComplete = () => {
    if (!selectedTrip) return;
    const result = completeTrip(selectedTrip.id, endOdometer);
    if (!result.success) { toast({ title: 'Error', description: result.error, variant: 'destructive' }); return; }
    toast({ title: 'Trip completed', description: `Distance: ${endOdometer - selectedTrip.start_odometer} km` });
    setCompleteOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Trip Dispatcher</h1>
          <p className="text-muted-foreground mt-1">Create and manage trips</p>
        </div>
        <Button onClick={() => { setForm({ vehicle_id: '', driver_id: '', cargo_weight: 0 }); setCreateOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />New Trip
        </Button>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vehicle</TableHead>
              <TableHead>Driver</TableHead>
              <TableHead>Cargo (kg)</TableHead>
              <TableHead>Start Odo</TableHead>
              <TableHead>End Odo</TableHead>
              <TableHead>Distance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {trips.map(t => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{getVehicleName(t.vehicle_id)}</TableCell>
                <TableCell>{getDriverName(t.driver_id)}</TableCell>
                <TableCell>{t.cargo_weight.toLocaleString()}</TableCell>
                <TableCell>{t.start_odometer.toLocaleString()}</TableCell>
                <TableCell>{t.end_odometer?.toLocaleString() || '—'}</TableCell>
                <TableCell>{t.end_odometer ? `${(t.end_odometer - t.start_odometer).toLocaleString()} km` : '—'}</TableCell>
                <TableCell><StatusBadge status={t.status} /></TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {t.status === 'Draft' && (
                      <Button variant="ghost" size="sm" onClick={() => handleDispatch(t.id)} className="gap-1">
                        <Play className="h-3.5 w-3.5" />Dispatch
                      </Button>
                    )}
                    {t.status === 'Dispatched' && (
                      <Button variant="ghost" size="sm" onClick={() => openComplete(t)} className="gap-1">
                        <CheckCircle className="h-3.5 w-3.5" />Complete
                      </Button>
                    )}
                    {(t.status === 'Draft' || t.status === 'Dispatched') && (
                      <Button variant="ghost" size="sm" onClick={() => { cancelTrip(t.id); toast({ title: 'Trip cancelled' }); }} className="gap-1">
                        <XCircle className="h-3.5 w-3.5" />Cancel
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Trip</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Vehicle (Available only)</Label>
              <Select value={form.vehicle_id} onValueChange={v => setForm(f => ({ ...f, vehicle_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>
                  {availableVehicles.map(v => (
                    <SelectItem key={v.id} value={v.id}>{v.name} ({v.license_plate}) — Cap: {v.max_capacity.toLocaleString()} kg</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Driver (On Duty only)</Label>
              <Select value={form.driver_id} onValueChange={v => setForm(f => ({ ...f, driver_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select driver" /></SelectTrigger>
                <SelectContent>
                  {availableDrivers.map(d => (
                    <SelectItem key={d.id} value={d.id}>{d.name} ({d.license_type})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Cargo Weight (kg)</Label>
              <Input type="number" value={form.cargo_weight} onChange={e => setForm(f => ({ ...f, cargo_weight: Number(e.target.value) }))} />
            </div>
          </div>
          <DialogFooter><Button onClick={handleCreate}>Create Trip</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={completeOpen} onOpenChange={setCompleteOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Complete Trip</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Start odometer: {selectedTrip?.start_odometer.toLocaleString()} km</p>
            <div className="space-y-2">
              <Label>End Odometer (km)</Label>
              <Input type="number" value={endOdometer} onChange={e => setEndOdometer(Number(e.target.value))} />
            </div>
          </div>
          <DialogFooter><Button onClick={handleComplete}>Complete Trip</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Trips;
