import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import * as XLSX from 'xlsx';
import { Search, Eye, X, FileSpreadsheet, Filter, Printer } from 'lucide-react';

const OrderRecap = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });

  const fetchData = () => {
    const url = `http://localhost:5000/api/order/all?start=${dateFilter.start}&end=${dateFilter.end}`;
    axios.get(url).then(res => {
      setOrders(res.data.filter(o => o.status === 'done'));
    });
  };

  useEffect(() => { fetchData(); }, []);

  const openDetail = async (order) => {
    setSelectedOrder(order);
    try {
      const res = await axios.get(`http://localhost:5000/api/order/details/${order.id}`);
      setOrderItems(res.data);
    } catch (err) { alert("Gagal ambil detail"); }
  };

  const downloadExcel = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/order/export-detailed');
      const worksheet = XLSX.utils.json_to_sheet(res.data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Detail");
      XLSX.writeFile(workbook, `Laporan_Resto_${new Date().toLocaleDateString()}.xlsx`);
    } catch (err) { alert("Gagal download!"); }
  };

  const filtered = orders.filter(o => 
    o.customer_name.toLowerCase().includes(search.toLowerCase()) || 
    o.table_number.toString().includes(search)
  );

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto pb-20 font-sans">
        
        {/* --- HEADER --- */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div className="text-left">
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-slate-800 uppercase leading-none">
              AUDIT <span className="text-red-600 italic">HISTORY.</span>
            </h1>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2 italic">
               Secure Transaction Intelligence
            </p>
          </div>
          <button 
            onClick={downloadExcel} 
            className="w-full md:w-auto bg-red-600 text-white font-black px-8 py-4 rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-red-100 hover:bg-red-700 transition-all text-xs uppercase tracking-widest"
          >
            <FileSpreadsheet size={18} /> Export Excel
          </button>
        </header>

        {/* --- SEARCH BAR (CLEAN WHITE) --- */}
        <div className="relative mb-6">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
          <input 
            type="text" placeholder="Cari nama pemesan atau meja..." 
            className="w-full bg-white border border-slate-100 p-5 pl-16 rounded-[30px] outline-none focus:border-red-600 transition shadow-sm text-sm font-bold text-slate-700"
            onChange={e => setSearch(e.target.value)} 
          />
        </div>

        {/* --- FILTER TANGGAL (WHITE & RED ACCENT) --- */}
        <div className="flex flex-col md:flex-row items-stretch gap-4 mb-12">
          <div className="flex-1 bg-white p-2 rounded-[30px] border border-slate-100 flex items-center gap-4 shadow-sm">
             <div className="flex-1 px-4 py-2">
                <p className="text-[9px] font-black text-slate-300 uppercase mb-1">Start Date</p>
                <input type="date" className="w-full bg-transparent text-slate-700 font-bold outline-none text-xs" onChange={e => setDateFilter({...dateFilter, start: e.target.value})} />
             </div>
             <div className="w-[1px] h-8 bg-slate-100 shrink-0"></div>
             <div className="flex-1 px-4 py-2">
                <p className="text-[9px] font-black text-slate-300 uppercase mb-1">End Date</p>
                <input type="date" className="w-full bg-transparent text-slate-700 font-bold outline-none text-xs" onChange={e => setDateFilter({...dateFilter, end: e.target.value})} />
             </div>
          </div>
          <button 
            onClick={fetchData}
            className="bg-red-600 text-white p-5 rounded-[25px] shadow-lg shadow-red-100 hover:bg-red-700 active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            <Filter size={20} strokeWidth={3} />
            <span className="md:hidden font-black text-xs uppercase tracking-widest">Filter Data</span>
          </button>
        </div>

        {/* --- TABLE (TOTAL CLEAN STYLE) --- */}
        <div className="bg-white rounded-[45px] border border-slate-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  <th className="p-8">Unit</th>
                  <th className="p-8">Customer</th>
                  <th className="p-8 text-right">Income</th>
                  <th className="p-8 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(o => (
                  <tr key={o.id} onClick={() => openDetail(o)} className="hover:bg-slate-50 transition cursor-pointer group">
                    <td className="p-8">
                       <span className="bg-red-50 text-red-600 px-4 py-1.5 rounded-xl font-black text-[11px] border border-red-100 italic">M-{o.table_number}</span>
                    </td>
                    <td className="p-8">
                       <p className="font-black text-slate-800 uppercase italic text-sm group-hover:text-red-600 transition">{o.customer_name}</p>
                       <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">{new Date(o.created_at).toLocaleDateString('id-ID')}</p>
                    </td>
                    <td className="p-8 text-right font-black text-slate-800 text-base italic">
                       Rp {Number(o.total_price).toLocaleString('id-ID')}
                    </td>
                    <td className="p-8 text-center">
                       <div className="bg-slate-50 p-3 rounded-2xl text-slate-300 group-hover:bg-red-600 group-hover:text-white transition-all inline-block shadow-sm">
                          <Eye size={18} />
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* --- MODAL STRUK (REMAINS THE SAME CLEAN STYLE) --- */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div id="receipt" className="bg-white text-slate-800 p-10 md:p-14 rounded-[60px] w-full max-w-md relative shadow-2xl animate-in zoom-in duration-300">
            <button onClick={() => setSelectedOrder(null)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-800 transition"><X size={32}/></button>
            <div className="text-center mb-10 px-1">
              <div className="text-red-600 font-black italic text-4xl tracking-tighter mb-1 uppercase">GAMPOENG<span className="text-slate-900">ACEH.</span></div>
              <div className="mt-8 border-y border-slate-100 border-dashed py-4 flex justify-between font-black text-[10px] uppercase tracking-widest text-slate-400 italic">
                <span>Table {selectedOrder.table_number}</span><span>ID #{selectedOrder.id}</span>
              </div>
              <div className="mt-8 text-left border-l-4 border-red-600 pl-6">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1 leading-none">Identitas:</p>
                <p className="text-2xl font-black uppercase text-black tracking-tighter leading-none italic">{selectedOrder.customer_name}</p>
              </div>
            </div>
            <div className="space-y-4 mb-10 border-t border-slate-50 pt-6 max-h-40 overflow-y-auto no-scrollbar">
              {orderItems.map((item, i) => (
                <div key={i} className="flex justify-between items-center italic uppercase">
                  <span className="text-slate-400 text-xs font-black">{item.qty}x <span className="text-slate-800 not-italic">{item.name}</span></span>
                  <span className="font-bold text-slate-800 text-xs">Rp {(item.qty * item.price).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-end font-black text-4xl tracking-tighter mb-10 italic border-t-2 border-slate-900 pt-8">
                <span className="text-slate-300 uppercase text-[10px] not-italic tracking-[0.4em] mb-2 leading-none">Total</span>
                <span className="text-red-600 leading-none">Rp {Number(selectedOrder.total_price).toLocaleString()}</span>
            </div>
            <button onClick={() => window.print()} className="w-full bg-slate-900 text-white font-black py-5 rounded-[28px] flex items-center justify-center gap-3 text-xs tracking-widest uppercase hover:bg-red-600 transition shadow-xl italic">
              <Printer size={18}/> Cetak Struk
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default OrderRecap;