import { useFleet } from '@/contexts/FleetContext';
import { KPICard } from '@/components/KPICard';
import { StatusBadge } from '@/components/StatusBadge';
import { Truck, Wrench, Activity, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Hero from '@/components/Hero';

const Dashboard = () => {
  const { vehicles, drivers, trips } = useFleet();
  const activeFleet = vehicles.filter(v => v.status === 'On Trip').length;
  const inMaintenance = vehicles.filter(v => v.status === 'In Shop').length;
  const utilization = vehicles.length > 0 ? Math.round((activeFleet / vehicles.length) * 100) : 0;
  const pendingTrips = trips.filter(t => t.status === 'Draft').length;

  return (
    <div className="space-y-8">
      <Hero />

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
        <p className="text-muted-foreground mt-1">Real-time fleet overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={Truck} label="Active Fleet" value={activeFleet} />
        <KPICard icon={Wrench} label="In Maintenance" value={inMaintenance} variant="destructive" />
        <KPICard icon={Activity} label="Utilization Rate" value={`${utilization}%`} />
        <KPICard icon={Clock} label="Pending Trips" value={pendingTrips} variant="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Fleet Status</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Plate</TableHead>
                  <TableHead>Odometer</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vehicles.map(v => (
                  <TableRow key={v.id}>
                    <TableCell className="font-medium">{v.name}</TableCell>
                    <TableCell className="text-muted-foreground">{v.license_plate}</TableCell>
                    <TableCell className="text-muted-foreground">{v.odometer.toLocaleString()} km</TableCell>
                    <TableCell><StatusBadge status={v.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Driver Status</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Driver</TableHead>
                  <TableHead>License</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {drivers.map(d => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.name}</TableCell>
                    <TableCell className="text-muted-foreground">{d.license_type}</TableCell>
                    <TableCell className="text-muted-foreground">{d.license_expiry_date}</TableCell>
                    <TableCell><StatusBadge status={d.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
