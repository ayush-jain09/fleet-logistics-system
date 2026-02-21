import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useFleet } from '@/contexts/FleetContext';

type Props = {
  title?: string;
  subtitle?: string;
  highlight?: string;
};

export const Hero = ({ title = 'FleetFlow — Command & Control', subtitle = 'Manage vehicles, drivers and trips with clarity and speed.', highlight = 'Get started' }: Props) => {
  const { vehicles, drivers, trips } = useFleet();
  const active = vehicles.filter(v => v.status === 'On Trip').length;
  const inMaintenance = vehicles.filter(v => v.status === 'In Shop').length;
  const utilization = vehicles.length > 0 ? Math.round((active / vehicles.length) * 100) : 0;
  const pending = trips.filter(t => t.status === 'Draft').length;

  return (
    <section className="bg-card p-6 rounded-lg shadow-sm">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        <div>
          <h2 className="text-4xl font-extrabold tracking-tight mb-2">{title}</h2>
          <p className="text-muted-foreground mb-4">{subtitle}</p>
          <div className="flex gap-3">
            <Link to="/vehicles"><Button>{highlight}</Button></Link>
            <Link to="/trips"><Button variant="outline">Create Trip</Button></Link>
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary to-accent p-6 rounded-lg text-white">
          <div className="text-sm uppercase opacity-80">Overview</div>
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{active}</div>
              <div className="text-xs opacity-80">Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{inMaintenance}</div>
              <div className="text-xs opacity-80">In Maintenance</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{utilization}%</div>
              <div className="text-xs opacity-80">Utilization</div>
            </div>
          </div>
          <div className="mt-4 text-sm opacity-90">Pending trips: <span className="font-semibold">{pending}</span></div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
