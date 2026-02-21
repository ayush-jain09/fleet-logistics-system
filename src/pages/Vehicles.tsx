import { useState } from 'react';
import { useFleet } from '@/contexts/FleetContext';
import { Vehicle, VehicleStatus } from '@/types/fleet';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatusBadge } from '@/components/StatusBadge';
import StatusPill from '@/components/StatusPill';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const defaultForm = { name: '', license_plate: '', max_capacity: 0, odometer: 0, acquisition_cost: 0, status: 'Available' as VehicleStatus };

const Vehicles = () => {
  const { vehicles, addVehicle, updateVehicle, deleteVehicle } = useFleet();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [form, setForm] = useState(defaultForm);

  const openAdd = () => { setEditing(null); setForm(defaultForm); setOpen(true); };
  const openEdit = (v: Vehicle) => {
    setEditing(v);
    setForm({ name: v.name, license_plate: v.license_plate, max_capacity: v.max_capacity, odometer: v.odometer, acquisition_cost: v.acquisition_cost, status: v.status });
    setOpen(true);
  };

  const handleSubmit = () => {
    // basic validation
    if (!form.name.trim() || !form.license_plate.trim()) {
      toast({ title: 'Validation error', description: 'Name and license plate are required', variant: 'destructive' });
      return;
    }
    const payload = {
      name: form.name.trim(),
      license_plate: form.license_plate.trim(),
      max_capacity: Number(form.max_capacity) || 0,
      odometer: Number(form.odometer) || 0,
      acquisition_cost: Number(form.acquisition_cost) || 0,
      status: form.status as VehicleStatus,
    };

    if (editing) {
      updateVehicle(editing.id, payload);
      toast({ title: 'Vehicle updated' });
    } else {
      const result = addVehicle(payload);
      if (!result.success) { toast({ title: 'Error', description: result.error, variant: 'destructive' }); return; }
      toast({ title: 'Vehicle added successfully' });
    }
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vehicle Registry</h1>
          <p className="text-muted-foreground mt-1">Manage your fleet vehicles</p>
        </div>
        <Button onClick={openAdd}><Plus className="h-4 w-4 mr-2" />Add Vehicle</Button>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>License Plate</TableHead>
              <TableHead>Capacity (kg)</TableHead>
              <TableHead>Odometer</TableHead>
              <TableHead>Acq. Cost</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicles.map(v => (
              <TableRow key={v.id}>
                <TableCell className="font-medium">{v.name}</TableCell>
                <TableCell>{v.license_plate}</TableCell>
                <TableCell>{v.max_capacity.toLocaleString()}</TableCell>
                <TableCell>{v.odometer.toLocaleString()} km</TableCell>
                <TableCell>${v.acquisition_cost.toLocaleString()}</TableCell>
                <TableCell><StatusPill status={v.status} /></TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(v)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => {
                      // confirm delete
                      // eslint-disable-next-line no-restricted-globals
                      if (!confirm(`Delete vehicle "${v.name}" (${v.license_plate})?`)) return;
                      deleteVehicle(v.id);
                      toast({ title: 'Vehicle deleted' });
                    }}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Vehicle' : 'Add Vehicle'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>License Plate</Label><Input value={form.license_plate} onChange={e => setForm(f => ({ ...f, license_plate: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Max Capacity (kg)</Label><Input type="number" value={form.max_capacity} onChange={e => setForm(f => ({ ...f, max_capacity: Number(e.target.value) }))} /></div>
              <div className="space-y-2"><Label>Odometer (km)</Label><Input type="number" value={form.odometer} onChange={e => setForm(f => ({ ...f, odometer: Number(e.target.value) }))} /></div>
            </div>
            <div className="space-y-2"><Label>Acquisition Cost ($)</Label><Input type="number" value={form.acquisition_cost} onChange={e => setForm(f => ({ ...f, acquisition_cost: Number(e.target.value) }))} /></div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as VehicleStatus }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(['Available', 'On Trip', 'In Shop', 'Retired'] as VehicleStatus[]).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button onClick={handleSubmit}>{editing ? 'Save Changes' : 'Add Vehicle'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Vehicles;
