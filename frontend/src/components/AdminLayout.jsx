import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Utensils, History, LogOut, Menu, X, BarChart3, CookingPot, Package } from 'lucide-react';

const AdminLayout = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const userData = JSON.parse(localStorage.getItem('user'));
  const role = userData?.role || 'admin';

  const logout = () => { localStorage.clear(); navigate('/login'); };

  const menuConfig = {
    cashier: [
      { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20}/> },
      { name: 'Manage Menu', path: '/admin/menu', icon: <Utensils size={20}/> },
      { name: 'Rekap Selesai', path: '/admin/rekap', icon: <History size={20}/> },
    ],
    chef: [
      { name: 'Kitchen View', path: '/admin/chef', icon: <CookingPot size={20}/> },
    ],
    stock_manager: [
      { name: 'Inventory Stock', path: '/admin/stock', icon: <Package size={20}/> },
      { name: 'Manage Recipe', path: '/admin/recipe', icon: <Utensils size={20}/> },
    ],
    owner: [
      { name: 'Financial Intel', path: '/owner/report', icon: <BarChart3 size={20}/> },
      { name: 'Audit Pesanan', path: '/admin/rekap', icon: <History size={20}/> },
    ],
    admin: [
      { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20}/> },
      { name: 'Menu Master', path: '/admin/menu', icon: <Utensils size={20}/> },
      { name: 'Rekap Selesai', path: '/admin/rekap', icon: <History size={20}/> },
      { name: 'Kitchen', path: '/admin/chef', icon: <CookingPot size={20}/> },
      { name: 'Inventory', path: '/admin/stock', icon: <Package size={20}/> },
      { name: 'Recipe', path: '/admin/recipe', icon: <Utensils size={20}/> },
      { name: 'Reports', path: '/owner/report', icon: <BarChart3 size={20}/> },
    ]
  };

  const menuItems = menuConfig[role] || menuConfig.cashier;

  return (
    <div className="flex h-screen bg-[#F9FAFB] text-slate-800 overflow-hidden font-sans uppercase">
      {/* MOBILE HEADER */}
      <div className="lg:hidden fixed top-0 left-0 w-full bg-white border-b border-slate-100 p-4 z-[100] flex justify-between items-center shadow-sm">
        <div className="text-xl font-black italic text-red-600 tracking-tighter">GAMPOENG<span className="text-slate-800">PRO</span></div>
        <button onClick={() => setIsOpen(!isOpen)} className="bg-red-600 text-white p-2 rounded-xl shadow-lg shadow-red-100 transition-all active:scale-95">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* --- SIDEBAR (WHITE THEME) --- */}
      <aside className={`fixed lg:relative inset-y-0 left-0 z-[110] w-72 h-full bg-white border-r border-slate-100 p-8 flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 shadow-2xl lg:shadow-none'}`}>
        <div className="mb-12 shrink-0">
          <div className="text-2xl font-black italic text-red-600 tracking-tighter leading-none">{role}<span className="text-slate-800">PRO.</span></div>
          <p className="text-[9px] font-bold text-slate-400 tracking-[0.4em] mt-2 italic opacity-60">Control Unit</p>
        </div>
        
        <nav className="flex-1 space-y-2 overflow-y-auto no-scrollbar">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path} to={item.path} onClick={() => setIsOpen(false)} 
                className={`flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 ${isActive ? 'bg-gradient-to-r from-red-600 to-rose-500 text-white font-bold shadow-lg shadow-red-100 scale-[1.02]' : 'text-slate-500 hover:bg-slate-50 hover:text-red-600'}`}
              >
                <div className={isActive ? "text-white" : "text-red-500"}>{item.icon}</div>
                <span className="text-[11px] font-black tracking-widest">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-6 border-t border-slate-50 shrink-0">
          <button onClick={logout} className="group flex items-center gap-4 w-full p-4 text-red-600 font-bold hover:bg-red-50 rounded-2xl transition-all">
            <div className="bg-red-100 p-2.5 rounded-xl group-hover:bg-red-600 group-hover:text-white transition-colors"><LogOut size={18} /></div>
            <span className="text-[10px] uppercase tracking-widest font-black italic">Log Out</span>
          </button>
        </div>
      </aside>

      {/* --- CONTENT AREA (LIGHT) --- */}
      <main className="flex-1 h-screen overflow-y-auto scroll-smooth p-6 md:p-12 pt-24 lg:pt-12 relative bg-[#F9FAFB]">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-500/[0.03] blur-[120px] rounded-full pointer-events-none"></div>
        <div className="relative z-10 max-w-6xl">{children}</div>
        <footer className="mt-20 pb-10 text-center opacity-30 italic"><p className="text-[9px] font-bold tracking-[1em] uppercase text-slate-400">Resto Gampoeng Aceh &bull; v2.0</p></footer>
      </main>

      {isOpen && <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[105] lg:hidden" onClick={() => setIsOpen(false)} />}
    </div>
  );
};

export default AdminLayout;