import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Sidebar } from './Sidebar';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Menu, LogOut } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const isMobile = useIsMobile();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  if (isMobile) {
    return (
      <div className="min-h-screen">
        <header className="sticky top-0 z-50 flex items-center justify-between gap-4 border-b bg-card px-4 py-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon"><Menu className="h-5 w-5" /></Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <Sidebar onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <div className="flex flex-col min-w-0">
              <h1 className="text-lg font-bold text-primary">FleetFlow</h1>
              <p className="text-xs text-muted-foreground truncate">{user?.name}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={logout} title="Sign Out">
            <LogOut className="h-5 w-5" />
          </Button>
        </header>
        <main className="p-4">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-auto p-8">{children}</main>
    </div>
  );
};
