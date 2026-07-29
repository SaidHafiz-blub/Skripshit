import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import { 
  Printer, Eye, X, Play, CheckCircle2, Activity, 
  BellRing, Send, Utensils, Clock, ReceiptText, ChevronRight,
  ShieldCheck, CookingPot, CheckCircle
} from 'lucide-react';

const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [helpCalls, setHelpCalls] = useState([]); 
  const [currentTime, setCurrentTime] = useState(new Date());

  const fetchData = async () => {
    try {
      const resOrders = await axios.get('http://localhost:5000/api/order/all');
      const activeOrders = resOrders.data.filter(o => o.status !== 'done' && !o.customer_name.includes("BANTUAN"));
      const sorted = activeOrders.sort((a, b) => (a.status === 'finished' || a.status === 'ready_to_serve' ? -1 : 1));
      setOrders(sorted);
      const resCalls = await axios.get('http://localhost:5000/api/order/active-calls');
      setHelpCalls(resCalls.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    const clock = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => { clearInterval(interval); clearInterval(clock); };
  }, []);

  const openDetail = async (order) => {
    setSelectedOrder(order);
    const res = await axios.get(`http://localhost:5000/api/order/details/${order.id}`);
    setOrderItems(res.data);
  };

  const updateStatus = async (id, status) => {
    await axios.put(`http://localhost:5000/api/order/status/${id}`, { status });
    setSelectedOrder(null); fetchData();
  };

  const resolveHelp = async (id) => {
    await axios.put(`http://localhost:5000/api/order/resolve-call/${id}`);
    fetchData();
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto pb-20 font-sans uppercase">
        
        {/* --- 🆘 EMERGENCY POPUP --- */}
        {helpCalls.length > 0 && (
          <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-slate-900/20 backdrop-blur-md">
            <div className="bg-white border-t-8 border-red-600 p-10 rounded-[50px] w-full max-w-sm text-center shadow-2xl">
              <BellRing size={48} className="text-red-600 animate-bounce mx-auto mb-6" />
              <h2 className="text-2xl font-black text-slate-800 tracking-tighter mb-6 italic">Bantuan!</h2>
              <div className="space-y-3">
                {helpCalls.map(call => (
                  <div key={call.id} className="flex items-center justify-between bg-red-50 p-4 rounded-2xl border border-red-100 transition-all hover:border-red-500">
                    <h4 className="text-lg font-black text-slate-800 italic uppercase">MEJA {call.table_number}</h4>
                    <button onClick={() => resolveHelp(call.id)} className="bg-red-600 text-white font-bold px-6 py-2 rounded-xl text-[10px] uppercase shadow-lg shadow-red-200">OK</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-6 px-1">
          <div className="text-left">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300 italic">Live Control Unit</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-slate-900 uppercase leading-none">
              ORDER <span className="text-red-600 italic">HUB.</span>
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

        {/* --- GRID CARDS (KOTAK & COMPACT) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 px-1">
          {orders.map(order => {
            const isReady = order.status === 'finished' || order.status === 'ready_to_serve';
            
            return (
              <div key={order.id} className={`group relative bg-white border border-slate-100 p-10 rounded-[55px] shadow-[0_20px_50px_rgba(0,0,0,0.03)] flex flex-col justify-between h-[400px] transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 overflow-hidden italic`}>
                
                <div className={`absolute bottom-0 left-0 w-full h-2 ${isReady ? 'bg-orange-500' : 'bg-red-600'}`}></div>

                <div>
                   {/* Top Badge */}
                  <div className="flex justify-center mb-10">
                    <div className={`px-4 py-1.5 rounded-full border text-[9px] font-black uppercase tracking-widest italic ${
                      isReady ? 'bg-orange-50 text-orange-600 border-orange-100 animate-pulse' : 'bg-red-50 text-red-600 border-red-100'
                    }`}>
                      {order.status.replace(/_/g, ' ')}
                    </div>
                  </div>

                  <div className="text-center">
                    <h3 className="text-6xl font-black text-slate-900 tracking-tighter uppercase leading-none italic mb-2">MEJA {order.table_number}</h3>
                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.3em]">{order.customer_name}</p>
                  </div>
                </div>

                <div className="space-y-4">
                   {order.status === 'pending' && (
                      <button onClick={() => updateStatus(order.id, 'validated')} className="w-full bg-red-600 text-white font-black py-6 rounded-[30px] flex items-center justify-center gap-3 text-sm uppercase shadow-lg shadow-red-200 active:scale-95 transition-all italic tracking-tighter">
                         <Send size={18} fill="currentColor" /> VALIDASI
                      </button>
                   )}
                   {order.status === 'finished' && (
                      <button onClick={() => updateStatus(order.id, 'ready_to_serve')} className="w-full bg-blue-600 text-white font-black py-6 rounded-[30px] flex items-center justify-center gap-3 text-sm uppercase shadow-lg active:scale-95 transition-all italic tracking-tighter">
                         <Utensils size={18} /> SAJIKAN MENU
                      </button>
                   )}
                   {order.status === 'ready_to_serve' && (
                      <button onClick={() => updateStatus(order.id, 'done')} className="w-full bg-[#111] text-white font-black py-6 rounded-[30px] flex items-center justify-center gap-3 text-sm uppercase shadow-lg active:scale-95 transition-all italic tracking-tighter">
                         <CheckCircle2 size={18} /> SELESAIKAN
                      </button>
                   )}
                   
                   <button onClick={() => openDetail(order)} className="w-full text-slate-300 font-bold text-[10px] uppercase tracking-[0.4em] flex items-center justify-center gap-2 hover:text-red-500 transition-all italic">
                     RINCIAN PESANAN <ChevronRight size={14} />
                   </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- MODAL RECEIPT (TETAP SAMA) --- */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div id="receipt" className="bg-white text-slate-800 p-10 md:p-14 rounded-[60px] w-full max-w-sm relative shadow-2xl animate-in zoom-in duration-300">
            <button onClick={() => setSelectedOrder(null)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-800 transition p-2"><X size={32}/></button>
            <div className="text-center mb-10">
              <div className="text-red-600 font-black italic text-4xl tracking-tighter mb-1 uppercase leading-none">GAMPOENG<span className="text-slate-900">ACEH.</span></div>
              <div className="mt-8 border-y border-slate-100 border-dashed py-4 flex justify-between font-black text-[10px] uppercase tracking-widest text-slate-400 italic text-left">
                <span>MEJA {selectedOrder.table_number}</span><span>ID #{selectedOrder.id}</span>
              </div>
              <div className="mt-8 text-left border-l-4 border-red-600 pl-6">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1 leading-none italic">Identity:</p>
                <p className="text-2xl font-black uppercase text-slate-900 tracking-tighter leading-none italic">{selectedOrder.customer_name}</p>
              </div>
            </div>
            <div className="space-y-4 mb-10 max-h-48 overflow-y-auto pr-2 no-scrollbar font-black uppercase italic">
              {orderItems.map((item, i) => (
                <div key={i} className="flex justify-between items-center text-xs border-b border-slate-50 pb-2">
                   <span className="text-slate-400">{item.qty}x <span className="text-slate-800 not-italic font-black">{item.name}</span></span>
                   <span className="font-bold text-slate-800">Rp {(item.qty * item.price).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-end font-black text-4xl tracking-tighter mb-10 italic border-t-2 border-slate-900 pt-8 uppercase">
                <span className="text-slate-200 text-xs not-italic tracking-[0.4em] mb-2 leading-none italic uppercase">Total</span>
                <span className="text-red-600 leading-none">Rp {Number(selectedOrder.total_price).toLocaleString()}</span>
            </div>
            <button onClick={() => window.print()} className="w-full bg-slate-900 text-white font-black py-5 rounded-[28px] flex items-center justify-center gap-3 text-xs tracking-widest uppercase hover:bg-red-600 transition shadow-xl italic shadow-slate-200">
              <Printer size={20}/> Print Receipt
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;