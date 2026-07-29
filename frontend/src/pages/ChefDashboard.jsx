import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import { 
  CookingPot, CheckCircle, Play, Clock, Utensils, 
  X, Activity, Send, CheckCircle2, ChevronRight, Timer
} from 'lucide-react';

const ChefDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  const fetchTasks = () => {
    axios.get('http://localhost:5000/api/order/all').then(res => {
      const kitchenOrders = res.data.filter(o => o.status === 'validated' || o.status === 'cooking');
      const sorted = kitchenOrders.sort((a, b) => (a.status === 'cooking' ? -1 : 1));
      setTasks(sorted);
    });
  };

  useEffect(() => {
    fetchTasks();
    const interval = setInterval(fetchTasks, 5000);
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => { clearInterval(interval); clearInterval(clock); };
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`http://localhost:5000/api/order/status/${id}`, { status });
      fetchTasks();
    } catch (err) { alert("Error"); }
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto pb-20 font-sans uppercase">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-6 px-1 text-left">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 bg-red-600 rounded-full animate-ping"></span>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 italic">Kitchen Monitor</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-slate-900 uppercase leading-none">
              KITCHEN <span className="text-red-600 italic font-black">UNIT.</span>
            </h1>
          </div>
          
          {/* DIGITAL CLOCK PILL */}
          <div className="bg-white border border-slate-100 p-1 rounded-full flex items-center shadow-sm">
             <div className="bg-[#111] px-5 py-2.5 rounded-full flex items-center gap-2">
                <Clock size={16} className="text-red-600" />
                <span className="text-sm font-black text-white tracking-widest tabular-nums italic">
                   {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
             </div>
             <span className="px-5 text-[9px] font-black text-red-400 uppercase italic tracking-widest leading-none">Sync Active</span>
          </div>
        </div>

        {/* --- GRID CARDS (DAPUR KOTAK) --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12 px-1">
          {tasks.map(order => {
             const isCooking = order.status === 'cooking';
             return (
                <div key={order.id} className="group relative bg-white border border-slate-100 p-10 rounded-[55px] shadow-[0_20px_50px_rgba(0,0,0,0.03)] flex flex-col justify-between h-[400px] transition-all duration-500 hover:shadow-2xl overflow-hidden italic">
                   <div className={`absolute bottom-0 left-0 w-full h-2 ${isCooking ? 'bg-orange-500 animate-pulse' : 'bg-red-600'}`}></div>

                   <div>
                      <div className="flex justify-center mb-10">
                        <div className={`px-4 py-1.5 rounded-full border text-[9px] font-black uppercase tracking-widest italic ${
                          isCooking ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-red-50 text-red-600 border-red-100'
                        }`}>
                          {isCooking ? 'Sedang Dimasak' : 'Antrean Baru'}
                        </div>
                      </div>

                      <div className="text-center">
                        <h3 className="text-5xl font-black text-slate-900 tracking-tighter uppercase leading-none italic mb-2">MEJA {order.table_number}</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">{order.customer_name}</p>
                      </div>
                   </div>

                   <div className="space-y-4">
                      {order.status === 'validated' ? (
                        <button onClick={() => updateStatus(order.id, 'cooking')} className="w-full bg-red-600 text-white font-black py-6 rounded-[30px] flex items-center justify-center gap-3 text-sm uppercase shadow-lg shadow-red-100 active:scale-95 transition-all">
                           <Play size={20} fill="currentColor"/> MULAI MASAK
                        </button>
                      ) : (
                        <button onClick={() => updateStatus(order.id, 'finished')} className="w-full bg-[#111] text-white font-black py-6 rounded-[30px] flex items-center justify-center gap-3 text-sm uppercase shadow-lg active:scale-95 transition-all">
                           <CheckCircle size={20} /> SELESAI MASAK
                        </button>
                      )}
                      
                      <div className="flex items-center justify-center gap-2 text-slate-300 py-2">
                        <Timer size={14} />
                        <span className="text-[9px] font-black uppercase tracking-widest italic leading-none">Monitoring Dapur</span>
                      </div>
                   </div>
                </div>
             );
          })}
        </div>
      </div>
    </AdminLayout>
  );
};

export default ChefDashboard;