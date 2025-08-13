import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import Head from 'next/head';

export default function AuthCallback() {
  const router = useRouter();
  const { user, loading, isAuthenticated, isDistributor, isAdmin } = useAuth();
  const [redirecting, setRedirecting] = useState(false);
  const [updatingRole, setUpdatingRole] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  // Check if there's a role stored in localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && !selectedRole) {
      const storedRole = localStorage.getItem('selectedRole');
      const timestamp = localStorage.getItem('selectedRoleTimestamp');
      
      console.log('Retrieved from localStorage:', { storedRole, timestamp });
      
      // Only use the role if it's valid and recent (within last 10 minutes)
      if (storedRole && 
          (storedRole === 'customer' || storedRole === 'distributor') &&
          timestamp && 
          (Date.now() - parseInt(timestamp) < 10 * 60 * 1000)) {
        
        console.log(`Valid role found in localStorage: ${storedRole}`);
        setSelectedRole(storedRole);
        
        // Clear localStorage after retrieval
        localStorage.removeItem('selectedRole');
        localStorage.removeItem('selectedRoleTimestamp');
      } else {
        console.log('No valid role found in localStorage or role expired');
      }
    }
  }, [selectedRole]);

  // Update user role if needed
  useEffect(() => {
    const updateUserRole = async () => {
      if (isAuthenticated && selectedRole && !updatingRole) {
        setUpdatingRole(true);
        
        try {
          // Call API to update user's role
          const { data } = await axios.put('/api/users/update-role', { 
            role: selectedRole 
          });
          
          if (data.success) {
            toast.success(`Your account has been set up as ${selectedRole === 'distributor' ? 'a distributor' : 'a customer'}`);
            
            // Force page reload to refresh the session with the new role
            window.location.href = selectedRole === 'distributor' 
              ? '/dashboard/distributor' 
              : '/dashboard/customer';
            
            return; // Stop execution since we're reloading the page
          }
        } catch (error) {
          console.error('Error updating role:', error);
          toast.error('Failed to update your account type');
        }
        
        setUpdatingRole(false);
      }
    };
    
    updateUserRole();
  }, [isAuthenticated, selectedRole, updatingRole]);

  // Handle redirection based on existing user role if not updating role
  useEffect(() => {
    if (!loading && isAuthenticated && !redirecting && !updatingRole) {
      setRedirecting(true);
      console.log('Ready to redirect user after authentication');
      
      // Show success message when authenticated
      toast.success('Login successful!');
      
      if (selectedRole) {
        console.log(`Using selected role from localStorage: ${selectedRole}`);
        // If we have a role from localStorage, we're in the process of updating it
        // The updateUserRole effect will handle this
        return;
      }
      
      console.log('No role found in localStorage, checking user object');
      console.log('Current user:', user?.name, 'Role:', user?.role);
      
      // Show role selection if we don't have one from localStorage and the user looks like
      // they might have come from OAuth registration (no role already set)
      const isNewOAuthUser = user && !user.role;
      if (isNewOAuthUser) {
        console.log('New OAuth user without role, redirecting to role selection');
        toast.error("We couldn't determine your account type. Please select your role.");
        router.replace('/account/select-role');
        return;
      }
      
      // Otherwise, redirect based on the user's role from the session
      console.log(`Redirecting based on user role: ${user?.role}`);
      if (isDistributor) {
        console.log('User is a distributor, redirecting to distributor dashboard');
        router.replace('/dashboard/distributor');
      } else if (isAdmin) {
        console.log('User is an admin, redirecting to admin dashboard');
        router.replace('/dashboard/admin');
      } else {
        console.log('User is a customer, redirecting to customer dashboard');
        router.replace('/dashboard/customer');
      }
    } else if (!loading && !isAuthenticated) {
      console.log('User not authenticated, redirecting to login');
      router.replace('/login');
    }
  }, [isAuthenticated, isDistributor, isAdmin, loading, router, redirecting, updatingRole, selectedRole, user]);

  return (
    <>
      <Head>
        <title>Signing in | SwapCart</title>
      </Head>
      <div className="flex justify-center items-center min-h-[80vh] bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
        <div className="glass rounded-xl p-8 shadow-xl flex flex-col items-center text-center">
          <div className="spinner mb-4"></div>
          <h1 className="text-xl font-bold text-white mb-2">
            {updatingRole ? 'Setting up your account' : 'Signing you in'}
          </h1>
          <p className="text-gray-300">
            {updatingRole 
              ? `Configuring your ${selectedRole} account...` 
              : 'Please wait while we finish the authentication process...'}
          </p>
        </div>
      </div>
    </>
  );
} 