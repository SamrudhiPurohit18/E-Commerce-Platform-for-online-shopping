import { createContext, useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { signIn, signOut, useSession } from 'next-auth/react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { data: session, status } = useSession();

  // Check if user is logged in
  useEffect(() => {
    const checkUserLoggedIn = async () => {
      try {
        // First check NextAuth session
        if (session && session.user) {
          setUser({
            _id: session.user.id,
            name: session.user.name,
            email: session.user.email,
            role: session.user.role,
            avatar: session.user.image || '',
          });
          setLoading(false);
          return;
        }

        // Fall back to checking our custom auth
        const { data } = await axios.get('/api/auth/me');
        if (data.success) {
          setUser(data.data);
        }
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    if (status !== 'loading') {
      checkUserLoggedIn();
    }
  }, [session, status]);

  // OAuth login
  const oauthLogin = async (provider, role = 'customer') => {
    try {
      setLoading(true);
      
      console.log('Starting OAuth login with provider:', provider);
      console.log('Selected role for OAuth login:', role);
      
      // Store the selected role in localStorage before redirecting
      if (typeof window !== 'undefined') {
        // Clear any existing role first
        localStorage.removeItem('selectedRole');
        // Set the new role with a timestamp to ensure it's fresh
        localStorage.setItem('selectedRole', role);
        localStorage.setItem('selectedRoleTimestamp', Date.now().toString());
        
        // Log for debugging
        console.log(`Setting selectedRole in localStorage: ${role}`);
        
        // Also set the role in a session cookie as backup
        document.cookie = `oauth_role=${role}; max-age=300; path=/;`; // 5 minute expiration
        console.log('Backup cookie set for role');
      }
      
      // Simple redirect to auth-callback after OAuth login
      console.log('Redirecting to auth-callback after OAuth login');
      
      // Note: We won't show a success message here since the authentication
      // process isn't complete yet - it will be shown after user creation
      await signIn(provider, { 
        redirect: true,
        callbackUrl: `/auth-callback`
      });
      
      // This won't run if redirect is true, but keeping it for fallback
      return true;
    } catch (error) {
      console.error('OAuth login error:', error);
      toast.error(`${provider} login failed: ${error.message}`);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Register user
  const register = async (userData) => {
    try {
      setLoading(true);
      const { data } = await axios.post('/api/auth/register', userData);
      
      if (data.success) {
        setUser(data.data);
        toast.success('Registration successful!');
        
        // Redirect based on role
        if (data.data.role === 'distributor') {
          router.push('/dashboard/distributor');
        } else if (data.data.role === 'admin') {
          router.push('/dashboard/admin');
        } else {
          router.push('/dashboard/customer');
        }
        
        return true;
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Login user
  const login = async (userData) => {
    try {
      setLoading(true);
      
      // Use NextAuth credentials provider
      const result = await signIn('credentials', {
        redirect: false,
        email: userData.email,
        password: userData.password,
      });
      
      if (result?.error) {
        toast.error(result.error || 'Login failed');
        return false;
      }
      
      toast.success('Login successful!');
      
      // Get user information after login
      const { data } = await axios.get('/api/auth/me');
      
      if (data.success) {
        setUser(data.data);
        
        // Redirect based on user role
        if (data.data.role === 'distributor') {
          router.push('/dashboard/distributor');
        } else if (data.data.role === 'admin') {
          router.push('/dashboard/admin');
        } else {
          router.push('/dashboard/customer');
        }
      } else {
        // Default redirection if role can't be determined
        router.push('/dashboard');
      }
      
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout user
  const logout = async () => {
    try {
      setLoading(true);
      
      // Try NextAuth logout
      await signOut({ redirect: false });
      
      // Also try our custom logout
      try {
        await axios.post('/api/auth/logout');
      } catch (error) {
        console.log('Custom logout error (ignored):', error);
      }
      
      setUser(null);
      toast.success('Logged out successfully');
      router.push('/login');
      return true;
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Update user profile
  const updateProfile = async (userData) => {
    try {
      setLoading(true);
      const { data } = await axios.put('/api/users/profile', userData);
      
      if (data.success) {
        setUser(data.data);
        toast.success('Profile updated successfully');
        return true;
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      toast.error(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        oauthLogin,
        updateProfile,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isDistributor: user?.role === 'distributor',
        isCustomer: user?.role === 'customer',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext); 