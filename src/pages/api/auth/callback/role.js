import { setCookie } from 'cookies-next';

export default function handler(req, res) {
  const { role } = req.query;
  
  // Set the role cookie
  if (role) {
    setCookie('oauth_role', role, { 
      req, 
      res, 
      maxAge: 5 * 60, // 5 minutes expiration
      path: '/'
    });
  }
  
  // Redirect to dashboard based on role
  if (role === 'distributor') {
    res.redirect('/dashboard/distributor');
  } else if (role === 'admin') {
    res.redirect('/dashboard/admin');
  } else {
    res.redirect('/dashboard/customer');
  }
} 