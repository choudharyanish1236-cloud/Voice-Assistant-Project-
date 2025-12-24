
export type OrderStatus = 'Preparing' | 'Baking' | 'On Time' | 'Delayed' | 'Completed' | 'Out for Delivery';

export interface Customer {
  id: string;
  name: string;
  phone: string;
}

export interface Order {
  id: string;
  customerId: string;
  items: string[];
  status: OrderStatus;
  estimatedArrival: string;
  deliveryAddress?: string;
  discountCode?: string;
}

export interface OrderSummary {
  id: string;
  items: string[];
  status: OrderStatus;
}

export interface OrderCheckResult {
  orderId: string;
  status: OrderStatus;
  message: string;
  discountCode?: string;
  etaMinutes?: number;
  trackingLink?: string;
}

export interface CustomerOrdersResult {
  orders: OrderSummary[];
  message: string;
}

export interface AuthResult {
  success: boolean;
  customerId?: string;
  customerName?: string;
  message: string;
}
