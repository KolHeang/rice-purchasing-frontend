'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Loader2, Sprout } from 'lucide-react';

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        router.push('/dashboard');
      } else {
        router.push('/authentication/login');
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 gap-4">
      <div className="w-16 h-16 rounded-3xl bg-primary/10 text-primary flex items-center justify-center animate-pulse">
        <Sprout size={32} />
      </div>
      <Loader2 className="animate-spin text-primary/40" size={24} />
    </div>
  );
}
