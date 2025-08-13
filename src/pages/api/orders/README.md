# SwapCart Order Management System

## Overview

The SwapCart order management system allows seamless order processing from payment to delivery. Here's how the order process flow works:

### Order Status Workflow

1. **Pending**: Initial status when an order is placed but not yet paid.
2. **Processing**: Automatically set when payment is verified through Razorpay.
3. **Shipped**: Set by the distributor when the order has been dispatched. Tracking information is added at this stage.
4. **Delivered**: Set by the distributor when the order has been delivered, or automatically updated if tracking shows delivery.
5. **Cancelled**: Can be set if an order needs to be cancelled.

## API Endpoints

### `/api/orders/[id]`

- `GET`: Fetch a specific order by ID
- `PUT`: Update order status, tracking number, and tracking URL

### `/api/orders/distributor`

- `GET`: Fetch all orders containing products from the authenticated distributor

### `/api/orders/user`

- `GET`: Fetch all orders for the authenticated customer

## Order Tracking

Customers can track their orders through:

1. The customer dashboard at `/dashboard/customer`
2. The orders page at `/orders`
3. The dedicated tracking page at `/track/[id]`
4. The order confirmation page at `/order-confirmation?orderId=[id]`

## Distributor Instructions

As a distributor, follow these steps to manage orders:

1. Access the orders management page at `/dashboard/distributor/orders`
2. Monitor new orders in the "Processing" status
3. When shipping an order:
   - Update the status to "Shipped"
   - Add the tracking number and courier tracking URL
4. When an order is delivered:
   - Update the status to "Delivered"

## Technical Implementation

The order process leverages several key features:

- Automatic status update from "Pending" to "Processing" after payment verification
- Role-based access control for order management
- Real-time status updates visible to customers
- Comprehensive tracking information display
- Visual timeline of order progress 