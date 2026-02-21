import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { FleetProvider } from "@/contexts/FleetContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { UserRole } from "@/types/fleet";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Vehicles from "./pages/Vehicles";
import Drivers from "./pages/Drivers";
import Trips from "./pages/Trips";
import Maintenance from "./pages/Maintenance";
import FuelExpenses from "./pages/FuelExpenses";
import Analytics from "./pages/Analytics";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const roleAccess: Record<string, UserRole[]> = {
  '/dashboard': ['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'],
  '/vehicles': ['Fleet Manager', 'Dispatcher', 'Safety Officer'],
  '/drivers': ['Fleet Manager', 'Dispatcher', 'Safety Officer'],
  '/trips': ['Fleet Manager', 'Dispatcher'],
  '/maintenance': ['Fleet Manager', 'Safety Officer'],
  '/fuel': ['Fleet Manager', 'Financial Analyst'],
  '/analytics': ['Fleet Manager', 'Financial Analyst'],
};

const ProtectedRoute = ({ children, path }: { children: React.ReactNode; path: string }) => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const allowed = roleAccess[path];
  if (allowed && user && !allowed.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <AppLayout>{children}</AppLayout>;
};

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<ProtectedRoute path="/dashboard"><Dashboard /></ProtectedRoute>} />
      <Route path="/vehicles" element={<ProtectedRoute path="/vehicles"><Vehicles /></ProtectedRoute>} />
      <Route path="/drivers" element={<ProtectedRoute path="/drivers"><Drivers /></ProtectedRoute>} />
      <Route path="/trips" element={<ProtectedRoute path="/trips"><Trips /></ProtectedRoute>} />
      <Route path="/maintenance" element={<ProtectedRoute path="/maintenance"><Maintenance /></ProtectedRoute>} />
      <Route path="/fuel" element={<ProtectedRoute path="/fuel"><FuelExpenses /></ProtectedRoute>} />
      <Route path="/analytics" element={<ProtectedRoute path="/analytics"><Analytics /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <FleetProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </FleetProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
