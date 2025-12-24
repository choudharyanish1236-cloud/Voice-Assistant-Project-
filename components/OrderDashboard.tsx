
import React from 'react';
import { getMockOrders } from '../services/orderService';
import { Clock, CheckCircle, Truck, AlertCircle, ChefHat, Flame, MapPin } from 'lucide-react';

const OrderDashboard: React.FC = () => {
  const orders = getMockOrders();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Preparing': return <ChefHat className="text-slate-500" size={18} />;
      case 'Baking': return <Flame className="text-orange-500" size={18} />;
      case 'On Time': return <Clock className="text-blue-500" size={18} />;
      case 'Delayed': return <AlertCircle className="text-red-500" size={18} />;
      case 'Completed': return <CheckCircle className="text-green-500" size={18} />;
      case 'Out for Delivery': return <Truck className="text-purple-500" size={18} />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Preparing': return 'bg-slate-50 text-slate-700 border-slate-100';
      case 'Baking': return 'bg-orange-50 text-orange-700 border-orange-100';
      case 'On Time': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Delayed': return 'bg-red-50 text-red-700 border-red-100';
      case 'Completed': return 'bg-green-50 text-green-700 border-green-100';
      case 'Out for Delivery': return 'bg-purple-50 text-purple-700 border-purple-100';
      default: return '';
    }
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight">SliceSync DB</h3>
        <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded font-bold">MOCK DATABASE</span>
      </div>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="flex flex-col p-4 border border-gray-50 rounded-2xl hover:bg-gray-50/50 transition-all group">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm font-black text-gray-800">Order #{order.id}</p>
                <p className="text-xs text-blue-600 font-bold">{order.phone}</p>
              </div>
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${getStatusColor(order.status)}`}>
                {getStatusIcon(order.status)}
                {order.status}
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-xs text-gray-500 font-medium">{order.customerName}</p>
              <p className="text-[10px] text-gray-400 italic">{order.items.join(', ')}</p>
              {order.status === 'Out for Delivery' && (
                <div className="mt-2 flex items-center gap-1 text-[10px] text-purple-600 font-bold bg-purple-50 p-1.5 rounded-lg border border-purple-100">
                  <MapPin size={10} /> {order.deliveryAddress} (ETA: 7m)
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderDashboard;
