
import React from 'react';
import LiveVoiceAgent from './components/LiveVoiceAgent';
import OrderDashboard from './components/OrderDashboard';
import WorkflowDiagram from './components/WorkflowDiagram';
import Documentation from './components/Documentation';
import { Pizza, Github, ExternalLink } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen pizza-gradient pb-20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-200">
              <Pizza size={24} />
            </div>
            <h1 className="text-xl font-black text-gray-800 tracking-tight">SliceSync<span className="text-orange-500">AI</span></h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-gray-500">
            <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold">LIVE API</span>
            <div className="flex items-center gap-1 hover:text-gray-800 cursor-pointer transition-colors">
              <Github size={16} /> Source
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Agent Interface */}
        <div className="lg:col-span-5 space-y-6">
          <div className="sticky top-24">
            <LiveVoiceAgent />
            <div className="mt-8">
              <OrderDashboard />
            </div>
          </div>
        </div>

        {/* Right: Technical Details & Logic */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <h2 className="text-3xl font-black text-gray-800 mb-2">Voice-to-Logic Flow</h2>
            <p className="text-gray-500 leading-relaxed max-w-2xl">
              Experience the future of customer service. SliceSync uses Gemini Live's multi-modal capabilities 
              to turn voice into business logic. Ask for your order status and watch the system query our mock database in real-time.
            </p>
          </div>

          <WorkflowDiagram />
          
          <Documentation />
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="max-w-7xl mx-auto px-4 mt-20 text-center border-t border-gray-200 pt-8">
        <p className="text-sm text-gray-400">© 2024 SliceSync AI Systems. Powered by Gemini Live API.</p>
        <div className="flex justify-center gap-4 mt-4 opacity-50 grayscale">
            <div className="h-6 w-24 bg-gray-300 rounded"></div>
            <div className="h-6 w-24 bg-gray-300 rounded"></div>
            <div className="h-6 w-24 bg-gray-300 rounded"></div>
        </div>
      </footer>
    </div>
  );
}

export default App;
