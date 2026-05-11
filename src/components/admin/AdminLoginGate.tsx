import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, LogOut, Loader2, Sparkles } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

export const logoutAdmin = async () => {
  await supabase.auth.signOut();
};

interface AdminLoginGateProps {
  children: React.ReactNode;
}

type AccessState = 'loading' | 'unauthenticated' | 'not_admin' | 'admin';

const AdminLoginGate = ({ children }: AdminLoginGateProps) => {
  const navigate = useNavigate();
  const [state, setState] = useState<AccessState>('loading');
  const [session, setSession] = useState<Session | null>(null);
  const [claiming, setClaiming] = useState(false);

  const checkAdmin = async (currentSession: Session | null) => {
    if (!currentSession) {
      setState('unauthenticated');
      return;
    }
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', currentSession.user.id)
      .eq('role', 'admin')
      .maybeSingle();
    if (error) {
      console.error('role check failed', error);
      setState('not_admin');
      return;
    }
    setState(data ? 'admin' : 'not_admin');
  };

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      // Defer DB call to avoid auth callback deadlock
      setTimeout(() => checkAdmin(newSession), 0);
    });
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      checkAdmin(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const claimAdmin = async () => {
    setClaiming(true);
    try {
      const { data, error } = await supabase.rpc('claim_first_admin');
      if (error) throw error;
      if (data === true) {
        toast({ title: 'You are now the admin', description: 'Welcome.' });
        await checkAdmin(session);
      } else {
        toast({
          title: 'Admin already exists',
          description: 'Ask an existing admin to grant you access.',
          variant: 'destructive',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to claim admin';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    } finally {
      setClaiming(false);
    }
  };

  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (state === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="glass glass-card rounded-2xl p-8 text-center">
            <div className="mx-auto h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Shield className="h-7 w-7 text-primary" />
            </div>
            <h1 className="font-display text-2xl mb-2">Admin access</h1>
            <p className="text-sm text-muted-foreground mb-6">
              You need to sign in to view the dashboard.
            </p>
            <Button className="w-full" onClick={() => navigate('/auth')}>
              Go to sign in
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (state === 'not_admin') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="glass glass-card rounded-2xl p-8 text-center">
            <div className="mx-auto h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Sparkles className="h-7 w-7 text-primary" />
            </div>
            <h1 className="font-display text-2xl mb-2">Not an admin</h1>
            <p className="text-sm text-muted-foreground mb-6">
              Signed in as <span className="font-medium">{session?.user.email}</span>. If you are the
              project owner setting this up for the first time, you can claim the admin role now.
            </p>
            <div className="flex flex-col gap-2">
              <Button onClick={claimAdmin} disabled={claiming}>
                {claiming ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Claim admin role'}
              </Button>
              <Button variant="outline" onClick={logoutAdmin}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign out
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              The claim is only available until the first admin exists.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AdminLoginGate;
