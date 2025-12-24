
import React from 'react';
import { Phone, Search, Database, MessageSquare, Ticket, CheckCircle, Clock, ShieldCheck, Map, ChefHat, Truck, List } from 'lucide-react';

const WorkflowDiagram: React.FC = () => {
  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
      <h3 className="text-xl font-black mb-10 text-gray-800 flex items-center gap-3">
        <Database className="text-orange-500" size={28} />
        Voice Logic Pipeline
      </h3>
      
      <div className="flex flex-col gap-12">
        {/* Step 1: Auth */}
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0">
            <Phone size={32} />
          </div>
          <div className="flex-1">
            <h4 className="font-black text-gray-800 text-sm uppercase">1. Customer Identification</h4>
            <p className="text-xs text-gray-500 mt-1">Mario asks for phone number. Calls <code className="bg-gray-100 px-1 rounded font-bold text-blue-600">verifyCustomer()</code>. If verified, moves to Order Inquiry.</p>
          </div>
          <div className="hidden md:flex flex-col items-center text-blue-300">
            <ShieldCheck size={24} />
          </div>
        </div>

        {/* Step 2: History or ID */}
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0">
            <List size={32} />
          </div>
          <div className="flex-1">
            <h4 className="font-black text-gray-800 text-sm uppercase">2. Discovery Options</h4>
            <p className="text-xs text-gray-500 mt-1">Mario offers to check a specific ID or list all <code className="bg-gray-100 px-1 rounded font-bold text-purple-600">getCustomerOrders()</code> for the caller.</p>
          </div>
          <div className="hidden md:flex flex-col items-center text-purple-300">
            <Search size={24} />
          </div>
        </div>

        {/* Step 3: Branching Logic */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
          <h4 className="font-black text-gray-800 text-xs uppercase mb-4 text-center">3. Status Decision Engine</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Branch icon={<ChefHat size={16}/>} label="Preparing" color="slate" />
            <Branch icon={<Truck size={16}/>} label="Delivery" color="purple" sub="Google Maps ETA" />
            <Branch icon={<Clock size={16}/>} label="Delayed" color="red" sub="Gen $5 Code" />
            <Branch icon={<CheckCircle size={16}/>} label="Complete" color="emerald" />
          </div>
        </div>

        {/* Step 4: Output */}
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0">
            <MessageSquare size={32} />
          </div>
          <div className="flex-1">
            <h4 className="font-black text-gray-800 text-sm uppercase">4. Conversational Output</h4>
            <p className="text-xs text-gray-500 mt-1">Gemini synthesizes natural voice feedback based on tool data, including tracking links or discount codes.</p>
          </div>
          <div className="hidden md:flex flex-col items-center text-orange-300">
            <Map size={24} />
          </div>
        </div>
      </div>
    </div>
  );
};

const Branch = ({ icon, label, color, sub }: { icon: any, label: string, color: string, sub?: string }) => {
  const colors: any = {
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    purple: 'bg-purple-100 text-purple-700 border-purple-200',
    red: 'bg-red-100 text-red-700 border-red-200',
    emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200'
  };
  return (
    <div className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border ${colors[color]} text-center`}>
      {icon}
      <span className="text-[10px] font-black uppercase tracking-tight">{label}</span>
      {sub && <span className="text-[8px] font-bold opacity-70 leading-none">{sub}</span>}
    </div>
  );
};

export default WorkflowDiagram;
