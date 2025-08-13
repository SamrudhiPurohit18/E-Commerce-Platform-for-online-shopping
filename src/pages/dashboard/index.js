import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useAuth } from '@/context/AuthContext';

export default function Dashboard() {
  const { user, loading, isAuthenticated, isDistributor, isAdmin } = useAuth();
  const router = useRouter();
  
  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (isDistributor) {
        router.push('/dashboard/distributor');
      } else if (isAdmin) {
        router.push('/dashboard/admin');
      } else {
        router.push('/dashboard/customer');
      }
    }
  }, [isAuthenticated, isDistributor, isAdmin, loading, router]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="spinner"></div>
      </div>
    );
  }
  
  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <div className="spinner"></div>
      <p className="ml-3">Redirecting to your dashboard...</p>
    </div>
  );
} 