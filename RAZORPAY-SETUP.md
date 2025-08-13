# Razorpay Integration Setup

This guide explains how to set up Razorpay payment gateway in the SwapCart application.

## Prerequisites

1. Sign up for a Razorpay account at [https://razorpay.com/](https://razorpay.com/)
2. Once registered, navigate to the Dashboard > Settings > API Keys
3. Generate your API Keys (test or live depending on your environment)

## Configuration

1. Create or modify the `.env.local` file in the root directory of your project
2. Add the following environment variables:

```
# Razorpay API Keys
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
```

Replace `your_razorpay_key_id` and `your_razorpay_key_secret` with your actual API keys from the Razorpay dashboard.

## Testing the Integration

1. Use Razorpay's test mode to simulate payments
2. For test payments, use the following card details:
   - Card Number: 4111 1111 1111 1111
   - Expiry: Any future date
   - CVV: Any 3-digit number
   - Name: Any name
   - 3D Secure Password: 1221

## Going Live

When you're ready to process real payments:

1. Complete Razorpay's verification process
2. Update your API keys in the `.env.local` file with live keys
3. Test the entire payment flow with a small real transaction

## Troubleshooting

- If payment verification fails, check the webhook configuration
- Ensure your server can reach Razorpay's servers
- Verify the API keys are correctly entered in your environment variables
- Check server logs for any error messages from Razorpay API calls 