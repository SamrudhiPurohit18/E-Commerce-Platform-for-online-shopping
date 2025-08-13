/**
 * Script to quickly update Razorpay keys across the application
 * Run this script with: node update-razorpay-keys.js
 */

const fs = require('fs');
const path = require('path');

// Replace these with your actual Razorpay API keys
const RAZORPAY_KEY_ID = 'rzp_test_xhhHfrdPz8kElq';
const RAZORPAY_KEY_SECRET = 'rALopF5UNAcI64OY8A3p8dqH';

// Files to update
const filesToUpdate = [
  { 
    path: 'src/pages/checkout.js',
    replacements: [
      { 
        search: 'key: "rzp_test_your_actual_key_here"',
        replace: `key: "${RAZORPAY_KEY_ID}"`
      }
    ]
  },
  {
    path: 'src/pages/api/payments/razorpay-create-order.js',
    replacements: [
      {
        search: 'key_id: "rzp_test_your_actual_key_here"',
        replace: `key_id: "${RAZORPAY_KEY_ID}"`
      },
      {
        search: 'key_secret: "your_actual_secret_here"',
        replace: `key_secret: "${RAZORPAY_KEY_SECRET}"`
      }
    ]
  },
  {
    path: 'src/pages/api/payments/razorpay-verify.js',
    replacements: [
      {
        search: 'createHmac(\'sha256\', "your_actual_secret_here")',
        replace: `createHmac('sha256', "${RAZORPAY_KEY_SECRET}")`
      }
    ]
  }
];

// Update each file
filesToUpdate.forEach(file => {
  const filePath = path.join(__dirname, file.path);
  
  try {
    // Read the file
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Apply replacements
    file.replacements.forEach(replacement => {
      content = content.replace(replacement.search, replacement.replace);
    });
    
    // Write the updated content back to the file
    fs.writeFileSync(filePath, content, 'utf8');
    
    console.log(`Successfully updated ${file.path}`);
  } catch (error) {
    console.error(`Error updating ${file.path}:`, error.message);
  }
});

console.log('\nDone! Your Razorpay keys have been updated in all files.');
console.log('To test the payment integration, restart your development server.'); 