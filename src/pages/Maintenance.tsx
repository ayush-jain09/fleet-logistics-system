import { useState } from 'react';
import { useFleet } from '@/contexts/FleetContext';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, CheckCircle } from 'lucide-react';

const Maintenance = () => {
  const { vehicles, maintenanceLogs, addMaintenanceLog, resolveMaintenanceLog } = useFleet();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ vehicle_id: '', description: '', cost: 0, date: new Date().toISOString().split('T')[0] });

  const getVehicleName = (id: string) => vehicles.find(v => v.id === id)?.name || 'Unknown';

  const handleSubmit = () => {
    if (!form.vehicle_id) { toast({ title: 'Please select a vehicle', variant: 'destructive' }); return; }
    addMaintenanceLog({ ...form, resolved: false });
    toast({ title: 'Maintenance logged', description: 'Vehicle status set to In Shop' });
    setOpen(false);
    setForm({ vehicle_id: '', description: '', cost: 0, date: new Date().toISOString().split('T')[0] });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Maintenance & Service</h1>
          <p className="text-muted-foreground mt-1">Track vehicle maintenance logs</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" />Log Maintenance</Button>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vehicle</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Cost</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {maintenanceLogs.map(m => (
              <TableRow key={m.id}>
                <TableCell className="font-medium">{getVehicleName(m.vehicle_id)}</TableCell>
                <TableCell>{m.description}</TableCell>
                <TableCell>${m.cost.toLocaleString()}</TableCell>
                <TableCell>{m.date}</TableCell>
                <TableCell>
                  <Badge variant={m.resolved ? 'secondary' : 'destructive'}>
                    {m.resolved ? 'Resolved' : 'In Progress'}
                  </Badge>
                </TableCell>
                <TableCell>
                  {!m.resolved && (
                    <Button variant="ghost" size="sm" onClick={() => { resolveMaintenanceLog(m.id); toast({ title: 'Maintenance resolved' }); }} className="gap-1">
                      <CheckCircle className="h-3.5 w-3.5" />Resolve
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Log Maintenance</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Vehicle</Label>
              <Select value={form.vehicle_id} onValueChange={v => setForm(f => ({ ...f, vehicle_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>
                  {vehicles.map(v => <SelectItem key={v.id} value={v.id}>{v.name} ({v.license_plate})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Cost ($)</Label><Input type="number" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: Number(e.target.value) }))} /></div>
            <div className="space-y-2"><Label>Date</Label><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
          </div>
          <DialogFooter><Button onClick={handleSubmit}>Log Maintenance</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Maintenance;
