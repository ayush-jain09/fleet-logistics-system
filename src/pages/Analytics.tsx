import { useFleet } from '@/contexts/FleetContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const COLORS = ['hsl(185, 70%, 45%)', 'hsl(142, 70%, 45%)', 'hsl(0, 70%, 55%)', 'hsl(220, 10%, 45%)'];

const Analytics = () => {
  const { vehicles, trips, fuelExpenses, maintenanceLogs } = useFleet();
  const { toast } = useToast();

  const fuelData = vehicles.map(v => {
    const vehicleTrips = trips.filter(t => t.vehicle_id === v.id && t.status === 'Completed');
    const totalDistance = vehicleTrips.reduce((sum, t) => sum + ((t.end_odometer || 0) - t.start_odometer), 0);
    const totalFuel = fuelExpenses.filter(e => e.vehicle_id === v.id && e.type === 'Fuel').reduce((sum, e) => sum + (e.liters || 0), 0);
    return { name: v.name, efficiency: totalFuel > 0 ? Number((totalDistance / totalFuel).toFixed(1)) : 0, distance: totalDistance };
  });

  const statusCounts = [
    { name: 'Available', value: vehicles.filter(v => v.status === 'Available').length },
    { name: 'On Trip', value: vehicles.filter(v => v.status === 'On Trip').length },
    { name: 'In Shop', value: vehicles.filter(v => v.status === 'In Shop').length },
    { name: 'Retired', value: vehicles.filter(v => v.status === 'Retired').length },
  ].filter(s => s.value > 0);

  const roiData = vehicles.map(v => {
    const fuelCost = fuelExpenses.filter(e => e.vehicle_id === v.id && e.type === 'Fuel').reduce((sum, e) => sum + e.cost, 0);
    const maintCost = maintenanceLogs.filter(m => m.vehicle_id === v.id).reduce((sum, m) => sum + m.cost, 0)
      + fuelExpenses.filter(e => e.vehicle_id === v.id && e.type === 'Maintenance').reduce((sum, e) => sum + e.cost, 0);
    const totalCost = fuelCost + maintCost;
    const revenue = totalCost * 1.5;
    return {
      name: v.name,
      fuelCost,
      maintCost,
      totalCost,
      revenue: Math.round(revenue),
      roi: v.acquisition_cost > 0 ? Number(((revenue - totalCost) / v.acquisition_cost * 100).toFixed(1)) : 0,
      acquisition: v.acquisition_cost,
    };
  });

  const exportCSV = () => {
    const headers = 'Vehicle,Acquisition Cost,Fuel Cost,Maint Cost,Total Cost,Revenue,ROI %\n';
    const rows = roiData.map(r => `${r.name},${r.acquisition},${r.fuelCost},${r.maintCost},${r.totalCost},${r.revenue},${r.roi}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'fleet-analytics.csv'; a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'CSV exported successfully' });
  };

  const tooltipStyle = { backgroundColor: 'hsl(222, 25%, 9%)', border: '1px solid hsl(220, 15%, 18%)', borderRadius: '8px', color: 'hsl(210, 20%, 95%)' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics & Reports</h1>
          <p className="text-muted-foreground mt-1">Fleet performance insights</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCSV}><Download className="h-4 w-4 mr-2" />Export CSV</Button>
          <Button variant="outline" onClick={() => toast({ title: 'PDF export coming soon' })}><Download className="h-4 w-4 mr-2" />PDF Report</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Fuel Efficiency (km/L)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={fuelData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 18%)" />
                <XAxis dataKey="name" stroke="hsl(215, 15%, 55%)" fontSize={12} />
                <YAxis stroke="hsl(215, 15%, 55%)" fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="efficiency" fill="hsl(185, 70%, 45%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Fleet Utilization</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={statusCounts} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}: ${value}`}>
                  {statusCounts.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Vehicle ROI Analysis</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vehicle</TableHead>
                <TableHead>Acquisition</TableHead>
                <TableHead>Fuel Cost</TableHead>
                <TableHead>Maint. Cost</TableHead>
                <TableHead>Revenue (est.)</TableHead>
                <TableHead>ROI</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roiData.map(r => (
                <TableRow key={r.name}>
                  <TableCell className="font-medium">{r.name}</TableCell>
                  <TableCell>${r.acquisition.toLocaleString()}</TableCell>
                  <TableCell>${r.fuelCost.toLocaleString()}</TableCell>
                  <TableCell>${r.maintCost.toLocaleString()}</TableCell>
                  <TableCell>${r.revenue.toLocaleString()}</TableCell>
                  <TableCell className={r.roi >= 0 ? 'text-status-available font-medium' : 'text-destructive font-medium'}>{r.roi}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Analytics;
