import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import FacebookProvider from 'next-auth/providers/facebook';
import CredentialsProvider from 'next-auth/providers/credentials';
import dbConnect from '@/utils/dbConnect';
import User from '@/models/User';
import { generateToken, setTokenCookie } from '@/utils/auth';
import { getCookie } from 'cookies-next';

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        await dbConnect();
        
        if (!credentials.email || !credentials.password) {
          return null;
        }
        
        const user = await User.findOne({ email: credentials.email }).select('+password');
        
        if (!user || !(await user.matchPassword(credentials.password))) {
          return null;
        }
        
        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        };
      }
    }),
  ],
  callbacks: {
    async jwt({ token, user, account, profile, trigger, session, req }) {
      // Initial sign in
      if (account && user) {
        // For OAuth providers
        if (account.provider === 'google' || account.provider === 'facebook') {
          await dbConnect();
          
          // Check if user exists in the database
          const existingUser = await User.findOne({ email: user.email });
          
          if (existingUser) {
            // If user exists, use their existing role from the database
            token.id = existingUser._id.toString();
            token.role = existingUser.role;
            console.log(`Existing user found: ${existingUser.name}, role: ${existingUser.role}`);
          } else {
            // For new users, get role preference through various methods
            let role = 'customer'; // Default role
            
            try {
              // Try to get role from cookies
              const oauthRole = getCookie('oauth_role', { req });
              if (oauthRole && (oauthRole === 'customer' || oauthRole === 'distributor')) {
                role = oauthRole;
                console.log(`Using role from cookie: ${role}`);
              }

              // Check custom header (might be set by client-side code)
              if (req && req.headers && req.headers['x-selected-role']) {
                const headerRole = req.headers['x-selected-role'];
                if (headerRole === 'customer' || headerRole === 'distributor') {
                  role = headerRole;
                  console.log(`Using role from header: ${role}`);
                }
              }
              
              // Note: we cannot access localStorage from server-side code
              // The auth-callback page will handle role updates from localStorage
            } catch (error) {
              console.error('Error getting role:', error);
            }
            
            console.log(`Creating new user with role: ${role}`);
            
            // Create a new user in the database
            const newUser = await User.create({
              name: user.name,
              email: user.email,
              // Generate a random password for OAuth users
              password: Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8),
              role: role,
              isEmailVerified: true,
              authProvider: account.provider,
              providerId: account.providerAccountId,
              // Set avatar if available from provider
              avatar: user.image || '',
            });
            
            token.id = newUser._id.toString();
            token.role = newUser.role;
          }
        } else {
          // For credentials provider
          token.id = user.id;
          token.role = user.role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      // Add properties to session from token
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        
        // Log session information for debugging
        console.log('Session updated with token data:');
        console.log('User ID:', session.user.id);
        console.log('User role:', session.user.role);
      }
      
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Override the default redirect to use auth-callback
      // This ensures our role-selection logic is applied
      if (url.startsWith(baseUrl)) {
        return `${baseUrl}/auth-callback`;
      }
      // Allows callback URLs on the same origin
      return url.startsWith(baseUrl) ? url : baseUrl;
    }
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  debug: process.env.NODE_ENV === 'development',
  secret: process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET,
};

export default NextAuth(authOptions); 