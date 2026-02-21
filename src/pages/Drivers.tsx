import { useState } from 'react';
import { useFleet } from '@/contexts/FleetContext';
import { Driver, DriverStatus } from '@/types/fleet';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatusBadge } from '@/components/StatusBadge';
import StatusPill from '@/components/StatusPill';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react';

const defaultForm = { name: '', license_type: '', license_expiry_date: '', status: 'On Duty' as DriverStatus };

const Drivers = () => {
  const { drivers, addDriver, updateDriver, deleteDriver } = useFleet();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Driver | null>(null);
  const [form, setForm] = useState(defaultForm);
  const today = new Date().toISOString().split('T')[0];

  const openAdd = () => { setEditing(null); setForm(defaultForm); setOpen(true); };
  const openEdit = (d: Driver) => {
    setEditing(d);
    setForm({ name: d.name, license_type: d.license_type, license_expiry_date: d.license_expiry_date, status: d.status });
    setOpen(true);
  };

  const handleSubmit = () => {
    if (editing) {
      updateDriver(editing.id, form);
      toast({ title: 'Driver updated' });
    } else {
      addDriver(form);
      toast({ title: 'Driver added' });
    }
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Driver Management</h1>
          <p className="text-muted-foreground mt-1">Manage drivers and compliance</p>
        </div>
        <Button onClick={openAdd}><Plus className="h-4 w-4 mr-2" />Add Driver</Button>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>License Type</TableHead>
              <TableHead>License Expiry</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {drivers.map(d => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">{d.name}</TableCell>
                <TableCell>{d.license_type}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className={d.license_expiry_date < today ? 'text-destructive' : ''}>{d.license_expiry_date}</span>
                    {d.license_expiry_date < today && (
                      <Badge variant="destructive" className="text-xs gap-1"><AlertTriangle className="h-3 w-3" />Expired</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell><StatusPill status={d.status} /></TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(d)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => { deleteDriver(d.id); toast({ title: 'Driver deleted' }); }}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Driver' : 'Add Driver'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>License Type</Label><Input value={form.license_type} onChange={e => setForm(f => ({ ...f, license_type: e.target.value }))} placeholder="e.g., CDL Class A" /></div>
            <div className="space-y-2"><Label>License Expiry Date</Label><Input type="date" value={form.license_expiry_date} onChange={e => setForm(f => ({ ...f, license_expiry_date: e.target.value }))} /></div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as DriverStatus }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(['On Duty', 'Off Duty', 'Suspended'] as DriverStatus[]).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button onClick={handleSubmit}>{editing ? 'Save Changes' : 'Add Driver'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Drivers;
