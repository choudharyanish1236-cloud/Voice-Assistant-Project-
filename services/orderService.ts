
import { Order, OrderCheckResult, Customer, AuthResult, CustomerOrdersResult } from '../types';

const MOCK_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'Alice Johnson', phone: '555-0101' },
  { id: 'c2', name: 'Bob Smith', phone: '555-0102' },
  { id: 'c3', name: 'Charlie Brown', phone: '555-0103' },
  { id: 'c4', name: 'Diana Prince', phone: '555-0104' }
];

const MOCK_ORDERS: Order[] = [
  {
    id: '1001',
    customerId: 'c1',
    items: ['Large Pepperoni Pizza', 'Garlic Knots'],
    status: 'Preparing',
    estimatedArrival: '25 minutes'
  },
  {
    id: '1002',
    customerId: 'c2',
    items: ['Medium Margherita', 'Coke'],
    status: 'Delayed',
    estimatedArrival: '40 minutes'
  },
  {
    id: '1003',
    customerId: 'c3',
    items: ['Veggie Supreme'],
    status: 'Baking',
    estimatedArrival: '15 minutes'
  },
  {
    id: '1004',
    customerId: 'c4',
    items: ['Hawaiian BBQ'],
    status: 'Out for Delivery',
    estimatedArrival: '8 minutes',
    deliveryAddress: '1600 Amphitheatre Pkwy, Mountain View, CA'
  }
];

// Fix: Augment mock orders with customer details (name and phone) for the dashboard view
export const getMockOrders = () => MOCK_ORDERS.map(o => {
  const customer = MOCK_CUSTOMERS.find(c => c.id === o.customerId);
  return {
    ...o,
    customerName: customer?.name || 'Unknown',
    phone: customer?.phone || 'N/A'
  };
});

export const verifyCustomer = (phone: string): AuthResult => {
  // Normalize phone for basic matching
  const cleanPhone = phone.replace(/\D/g, '');
  const customer = MOCK_CUSTOMERS.find(c => c.phone.replace(/\D/g, '') === cleanPhone);

  if (customer) {
    return {
      success: true,
      customerId: customer.id,
      customerName: customer.name,
      message: `Welcome back, ${customer.name}. I've verified your account.`
    };
  }

  return {
    success: false,
    message: "I'm sorry, I couldn't find an account with that phone number. Would you like me to connect you with a human representative?"
  };
};

export const getCustomerOrders = (phoneNumber: string): CustomerOrdersResult => {
  const cleanPhone = phoneNumber.replace(/\D/g, '');
  const customer = MOCK_CUSTOMERS.find(c => c.phone.replace(/\D/g, '') === cleanPhone);

  if (!customer) {
    return {
      orders: [],
      message: "I couldn't find any orders for that phone number."
    };
  }

  const customerOrders = MOCK_ORDERS.filter(o => o.customerId === customer.id);
  
  if (customerOrders.length === 0) {
    return {
      orders: [],
      message: `I see you're a customer, ${customer.name}, but you don't have any active orders right now.`
    };
  }

  return {
    orders: customerOrders.map(o => ({
      id: o.id,
      items: o.items,
      status: o.status
    })),
    message: `I found ${customerOrders.length} order${customerOrders.length > 1 ? 's' : ''} for you.`
  };
};

export const checkOrderStatus = (orderId: string): OrderCheckResult => {
  const order = MOCK_ORDERS.find(o => o.id === orderId);

  if (!order) {
    return {
      orderId,
      status: 'On Time',
      message: `I'm sorry, I couldn't find an order with ID ${orderId}. Please double check the number.`
    };
  }

  let message = '';
  let discountCode = undefined;
  let etaMinutes = undefined;
  let trackingLink = undefined;

  switch (order.status) {
    case 'Preparing':
      message = `Our chefs are currently preparing your items: ${order.items.join(', ')}. It should be ready to bake in a few minutes.`;
      break;
    case 'Baking':
      message = `Your pizza is in the oven right now! It smells amazing. We expect it to be ready for delivery in about ${order.estimatedArrival}.`;
      break;
    case 'Delayed':
      discountCode = `SORRY5-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      message = `I'm so sorry, but your order is currently delayed. It should be with you in ${order.estimatedArrival}. As an apology, please use the code ${discountCode} for $5 off your next order.`;
      break;
    case 'Out for Delivery':
      // Simulate Google Maps logic
      etaMinutes = 7; 
      trackingLink = `https://maps.slicesync.com/track/${orderId}`;
      message = `Your order is on its way! Our driver is about ${etaMinutes} minutes away from ${order.deliveryAddress}. I can text you a real-time tracking link if you'd like.`;
      break;
    case 'Completed':
      message = `Your order was marked as completed and delivered. We hope you enjoyed your meal!`;
      break;
    default:
      message = `Your order status is ${order.status}. Estimated arrival: ${order.estimatedArrival}.`;
  }

  return {
    orderId,
    status: order.status,
    message,
    discountCode,
    etaMinutes,
    trackingLink
  };
};
