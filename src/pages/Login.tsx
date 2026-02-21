import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '@/types/fleet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Truck, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api';

const roles: UserRole[] = ['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'];

const Login = () => {
  const { login, loginWithCredentials } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Tab state
  const [activeTab, setActiveTab] = useState('login');
  
  // Loading states
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  // Forgot Password state
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginShowPw, setLoginShowPw] = useState(false);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPw, setRegConfirmPw] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('Fleet Manager');
  const [regShowPw, setRegShowPw] = useState(false);
  const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!loginEmail.trim() || !loginPassword.trim()) {
      toast({
        title: 'Error',
        description: 'Email aur password dono required hain.',
        variant: 'destructive'
      });
      return;
    }

    if (!emailRegex.test(loginEmail.trim())) {
      toast({
        title: 'Invalid Email',
        description: 'Please enter a valid email address.',
        variant: 'destructive'
      });
      return;
    }

    setIsLoggingIn(true);

    // Try real API login first
    const apiOk = await loginWithCredentials(loginEmail.trim(), loginPassword);
    if (apiOk) {
      toast({ title: 'Welcome!', description: 'Login successful.' });
      setIsLoggingIn(false);
      navigate('/dashboard');
      return;
    }

    // Fallback to demo/local mock behavior
    const matchedRole = roles.find(r => {
      const mockEmails: Record<UserRole, string> = {
        'Fleet Manager': 'manager@fleetflow.com',
        'Dispatcher': 'dispatcher@fleetflow.com',
        'Safety Officer': 'safety@fleetflow.com',
        'Financial Analyst': 'analyst@fleetflow.com',
      };
      return mockEmails[r] === loginEmail.toLowerCase().trim();
    });

    if (matchedRole && loginPassword === 'demo123') {
      login(matchedRole);
      toast({
        title: 'Welcome!',
        description: `${matchedRole} ke roop mein login successful.`
      });
      setIsLoggingIn(false);
      navigate('/dashboard');
    } else {
      toast({
        title: 'Login Failed',
        description: 'Invalid email ya password.',
        variant: 'destructive'
      });
      setIsLoggingIn(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!forgotEmail.trim()) {
      toast({
        title: 'Error',
        description: 'Email address enter karein.',
        variant: 'destructive'
      });
      return;
    }

    if (!emailRegex.test(forgotEmail.trim())) {
      toast({
        title: 'Invalid Email',
        description: 'Valid email address enter karein.',
        variant: 'destructive'
      });
      return;
    }

    setForgotLoading(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    toast({
      title: 'Password Reset Email Sent',
      description: `Reset link ${forgotEmail} par bhej diya gaya. Apna inbox check karein.`,
      variant: 'default'
    });

    setForgotEmail('');
    setForgotPasswordOpen(false);
    setForgotLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!regName.trim() || !regEmail.trim() || !regPassword.trim() || !regConfirmPw.trim()) {
    toast({
      title: 'Error',
      description: 'Sabhi fields fill karein.',
      variant: 'destructive'
    });
    return;
  }

  if (!emailRegex.test(regEmail.trim())) {
    toast({
      title: 'Invalid Email',
      description: 'Please enter a valid email address.',
      variant: 'destructive'
    });
    return;
  }

  if (!strongPasswordRegex.test(regPassword)) {
    toast({
      title: 'Weak Password',
      description:
        'Password me 8 characters, 1 capital, 1 small, 1 number aur 1 special character hona chahiye.',
      variant: 'destructive'
    });
    return;
  }

  if (regPassword !== regConfirmPw) {
    toast({
      title: 'Error',
      description: 'Passwords match nahi kar rahe.',
      variant: 'destructive'
    });
    return;
  }

  setIsRegistering(true);

  try {
    // Call register API
    const response = await api.post('/api/auth/register', {
      name: regName.trim(),
      email: regEmail.trim(),
      password: regPassword,
      role: regRole
    });

    if (response.user) {
      // Registration successful, now try to login
      const loginSuccess = await loginWithCredentials(regEmail.trim(), regPassword);
      
      if (loginSuccess) {
        toast({
          title: 'Welcome!',
          description: `Account successfully created aur ${regRole} ke roop mein login ho gaye!`
        });
        setIsRegistering(false);
        navigate('/dashboard');
      } else {
        toast({
          title: 'Registration Successful!',
          description: 'Ab login karein apna account use karne k liye.'
        });
        // Clear registration form
        setRegName('');
        setRegEmail('');
        setRegPassword('');
        setRegConfirmPw('');
        setRegRole('Fleet Manager');
        setRegShowPw(false);
        setIsRegistering(false);
        // Switch to login tab
        setActiveTab('login');
        // Pre-fill login email
        setLoginEmail(regEmail.trim());
        setLoginPassword('');
      }
    }
  } catch (err: any) {
    setIsRegistering(false);
    toast({
      title: 'Registration Failed',
      description: err.message || 'Something went wrong. Please try again.',
      variant: 'destructive'
    });
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <Card className="border-border/50 shadow-lg">
          <CardHeader className="text-center space-y-4 pb-2">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Truck className="h-8 w-8 text-primary" />
            </div>
            <div>
              <CardTitle className="text-3xl font-bold tracking-tight">FleetFlow</CardTitle>
              <CardDescription className="text-base mt-2">Modular Fleet & Logistics Management</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              {/* LOGIN TAB */}
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      type="email"
                      placeholder="manager@fleetflow.com"
                      value={loginEmail}
                      onChange={e => setLoginEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Password</label>
                    <div className="relative">
                      <Input
                        type={loginShowPw ? 'text' : 'password'}
                        placeholder="Enter password"
                        value={loginPassword}
                        onChange={e => setLoginPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        onClick={() => setLoginShowPw(!loginShowPw)}
                      >
                        {loginShowPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <button
                      type="button"
                      className="text-sm text-primary hover:underline"
                      onClick={() => setForgotPasswordOpen(true)}
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <Button type="submit" className="w-full h-11 text-base font-semibold" disabled={isLoggingIn}>
                    {isLoggingIn ? 'Signing In...' : 'Sign In'}
                  </Button>
                  <div className="rounded-lg bg-muted/50 p-3 space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground">Demo Credentials:</p>
                    <div className="grid grid-cols-1 gap-1 text-xs text-muted-foreground">
                      <span>📧 manager@fleetflow.com</span>
                      <span>📧 dispatcher@fleetflow.com</span>
                      <span>📧 safety@fleetflow.com</span>
                      <span>📧 analyst@fleetflow.com</span>
                      <span>🔑 Password: <code className="bg-muted px-1 rounded">demo123</code></span>
                    </div>
                  </div>
                </form>
              </TabsContent>

              {/* REGISTER TAB */}
              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Full Name</label>
                    <Input
                      placeholder="Enter your name"
                      value={regName}
                      onChange={e => setRegName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      value={regEmail}
                      onChange={e => setRegEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Role</label>
                    <Select value={regRole} onValueChange={v => setRegRole(v as UserRole)}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {roles.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Password</label>
                    <div className="relative">
                      <Input
                        type={regShowPw ? 'text' : 'password'}
                        placeholder="Min 6 characters"
                        value={regPassword}
                        onChange={e => setRegPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        onClick={() => setRegShowPw(!regShowPw)}
                      >
                        {regShowPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Confirm Password</label>
                    <Input
                      type="password"
                      placeholder="Re-enter password"
                      value={regConfirmPw}
                      onChange={e => setRegConfirmPw(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="w-full h-11 text-base font-semibold" disabled={isRegistering}>
                    {isRegistering ? 'Creating Account...' : 'Create Account'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Forgot Password Dialog */}
      <Dialog open={forgotPasswordOpen} onOpenChange={setForgotPasswordOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Password Reset</DialogTitle>
            <DialogDescription>
              Apna email enter karein aur hum aapko password reset link bhej denge.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Email Address</label>
              <Input
                type="email"
                placeholder="your@email.com"
                value={forgotEmail}
                onChange={e => setForgotEmail(e.target.value)}
                disabled={forgotLoading}
              />
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setForgotPasswordOpen(false)}
                disabled={forgotLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={forgotLoading}
              >
                {forgotLoading ? 'Bhej rahe hain...' : 'Reset Link Bhejo'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Login;
