import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';

export default function OrdersRedirect() {
  const router = useRouter();
  const { user, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else {
        // Redirect to the customer dashboard or a specific orders page once it's created
        router.push('/dashboard/customer');
      }
    }
  }, [isAuthenticated, loading, router]);

  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <div className="spinner"></div>
      <p className="ml-3">Redirecting to your orders...</p>
    </div>
  );
} 