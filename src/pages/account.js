import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function AccountRedirect() {
  const router = useRouter();
  const { user, loading, isAuthenticated, isDistributor, isAdmin } = useAuth();
  const { profile, role } = router.query;
  const [processingRole, setProcessingRole] = useState(false);

  // Handle role assignment for OAuth users
  useEffect(() => {
    const updateUserRole = async () => {
      if (isAuthenticated && role && !processingRole) {
        setProcessingRole(true);
        
        try {
          // Call API to update user's role
          const { data } = await axios.put('/api/users/update-role', { role });
          
          if (data.success) {
            toast.success(`Your account has been set up as a ${role}`);
            
            // Redirect based on role
            if (role === 'distributor') {
              router.replace('/dashboard/distributor');
            } else {
              router.replace('/dashboard/customer');
            }
          } else {
            toast.error('Failed to set up your account');
            router.replace('/dashboard/customer');
          }
        } catch (error) {
          console.error('Error updating role:', error);
          toast.error('Failed to set up your account');
          router.replace('/dashboard/customer');
        }
      }
    };
    
    updateUserRole();
  }, [isAuthenticated, role, router, processingRole]);

  // Normal redirection logic
  useEffect(() => {
    if (!loading && !processingRole && !role) {
      if (!isAuthenticated) {
        router.push('/login');
      } else if (profile === 'true') {
        router.push('/account/profile');
      } else if (isDistributor) {
        router.push('/dashboard/distributor');
      } else if (isAdmin) {
        router.push('/dashboard/admin');
      } else {
        router.push('/dashboard/customer');
      }
    }
  }, [isAuthenticated, isDistributor, isAdmin, loading, router, profile, processingRole, role]);

  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <div className="spinner"></div>
      <p className="ml-3">
        {processingRole ? `Setting up your ${role} account...` : 'Redirecting to your dashboard...'}
      </p>
    </div>
  );
} 