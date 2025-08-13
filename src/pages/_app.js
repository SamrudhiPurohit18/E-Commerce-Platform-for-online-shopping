import { Toaster } from 'react-hot-toast';
import '../styles/globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { AuthProvider } from '@/context/AuthContext';
import { useEffect } from 'react';
import { SessionProvider } from 'next-auth/react';
import axios from 'axios';

// Configure axios defaults
axios.defaults.withCredentials = true;

function MyApp({ Component, pageProps: { session, ...pageProps } }) {
  // Force dark mode on mount and prevent any light mode
  useEffect(() => {
    // Apply dark mode class to html element
    document.documentElement.classList.add('dark');
    // Store dark theme preference in local storage
    localStorage.setItem('theme', 'dark');
  }, []);
  
  return (
    <SessionProvider session={session}>
      <AuthProvider>
        <Toaster position="top-center" toastOptions={{
          style: {
            background: '#0f172a',
            color: '#e2e8f0',
            border: '1px solid #1e293b',
          },
        }} />
        <div className="min-h-screen flex flex-col bg-slate-900 text-white dark">
          <Navbar />
          <main className="flex-grow container mx-auto px-4 py-8">
            <Component {...pageProps} />
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </SessionProvider>
  );
}

export default MyApp; 