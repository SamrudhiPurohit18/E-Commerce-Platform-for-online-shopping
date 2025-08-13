import { setCookie } from 'cookies-next';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }
  
  try {
    const { role } = req.body;
    
    if (!role || (role !== 'customer' && role !== 'distributor')) {
      return res.status(400).json({ success: false, message: 'Invalid role specified' });
    }
    
    // Set cookie with the role
    setCookie('oauth_role', role, { 
      req, 
      res, 
      maxAge: 300, // 5 minutes expiration
      path: '/'
    });
    
    // The cookie will be sent on the next request to this domain
    
    return res.status(200).json({ 
      success: true, 
      message: `Role preference set to ${role}` 
    });
  } catch (error) {
    console.error('Preauth error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
} 