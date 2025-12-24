
import React from 'react';
import { Book, Code, Layers, Zap, MapPin, Shield, History } from 'lucide-react';

const Documentation: React.FC = () => {
  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
      <h3 className="text-xl font-black text-gray-800 flex items-center gap-3">
        <Book className="text-orange-500" size={28} />
        Developer Documentation
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-blue-600 font-black text-sm uppercase">
            <Shield size={18} />
            <span>Authentication Layer</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            The voice flow starts with mandatory phone number verification. Mario uses the 
            <code className="text-blue-600 font-bold">verifyCustomer</code> tool to authenticate 
            the user before allowing access to order data or history.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-green-600 font-black text-sm uppercase">
            <History size={18} />
            <span>Order History API</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            New <code className="text-green-600 font-bold">getCustomerOrders</code> functionality 
            allows authenticated users to query their entire order record. Mario can summarize 
            all pending and completed items found in the database.
          </p>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-100">
        <div className="flex items-center gap-2 text-orange-600 font-black text-sm uppercase mb-3">
          <Layers size={18} />
          <span>Enhanced State Machine</span>
        </div>
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="text-[10px] text-gray-500"><strong className="text-gray-800">Preparing:</strong> Kitchen queuing logic.</div>
          <div className="text-[10px] text-gray-500"><strong className="text-gray-800">Baking:</strong> Live oven timer simulation.</div>
          <div className="text-[10px] text-gray-500"><strong className="text-gray-800">Delayed:</strong> Dynamic Discount Code Gen.</div>
        </div>
      </div>
    </div>
  );
};

export default Documentation;
