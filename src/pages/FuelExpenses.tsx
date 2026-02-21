import { useState } from 'react';
import { useFleet } from '@/contexts/FleetContext';
import { ExpenseType } from '@/types/fleet';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Plus } from 'lucide-react';

const FuelExpenses = () => {
  const { vehicles, fuelExpenses, addFuelExpense } = useFleet();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ vehicle_id: '', type: 'Fuel' as ExpenseType, liters: 0, cost: 0, date: new Date().toISOString().split('T')[0] });

  const getVehicleName = (id: string) => vehicles.find(v => v.id === id)?.name || 'Unknown';

  const handleSubmit = () => {
    if (!form.vehicle_id) { toast({ title: 'Please select a vehicle', variant: 'destructive' }); return; }
    addFuelExpense({ ...form, liters: form.type === 'Fuel' ? form.liters : null });
    toast({ title: 'Expense logged' });
    setOpen(false);
    setForm({ vehicle_id: '', type: 'Fuel', liters: 0, cost: 0, date: new Date().toISOString().split('T')[0] });
  };

  const vehicleTotals = vehicles.map(v => {
    const expenses = fuelExpenses.filter(e => e.vehicle_id === v.id);
    return { vehicle: v, totalCost: expenses.reduce((sum, e) => sum + e.cost, 0) };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fuel & Expenses</h1>
          <p className="text-muted-foreground mt-1">Track operational costs</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" />Log Expense</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {vehicleTotals.map(({ vehicle, totalCost }) => (
          <Card key={vehicle.id}>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">{vehicle.name}</p>
              <p className="text-2xl font-bold mt-1">${totalCost.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">Total operational cost</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Vehicle</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Liters</TableHead>
              <TableHead>Cost</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fuelExpenses.map(e => (
              <TableRow key={e.id}>
                <TableCell className="font-medium">{getVehicleName(e.vehicle_id)}</TableCell>
                <TableCell><Badge variant="outline">{e.type}</Badge></TableCell>
                <TableCell>{e.liters ?? '—'}</TableCell>
                <TableCell>${e.cost.toLocaleString()}</TableCell>
                <TableCell>{e.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Log Expense</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Vehicle</Label>
              <Select value={form.vehicle_id} onValueChange={v => setForm(f => ({ ...f, vehicle_id: v }))}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>
                  {vehicles.map(v => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v as ExpenseType }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Fuel">Fuel</SelectItem>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.type === 'Fuel' && (
              <div className="space-y-2"><Label>Liters</Label><Input type="number" value={form.liters} onChange={e => setForm(f => ({ ...f, liters: Number(e.target.value) }))} /></div>
            )}
            <div className="space-y-2"><Label>Cost ($)</Label><Input type="number" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: Number(e.target.value) }))} /></div>
            <div className="space-y-2"><Label>Date</Label><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
          </div>
          <DialogFooter><Button onClick={handleSubmit}>Log Expense</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FuelExpenses;
