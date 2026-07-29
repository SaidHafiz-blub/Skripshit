import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { User, ShieldCheck, Lock, UserCircle, UtensilsCrossed, Box, LayoutGrid } from 'lucide-react';

const LoginPage = () => {
  const [role, setRole] = useState('cashier'); 
  const [form, setForm] = useState({ username: '', password: '' });
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/login', form);
      const user = res.data.user;

      if (user.role !== role) {
        alert(`Akun ini terdaftar sebagai ${user.role.toUpperCase()}!`);
        return;
      }

      localStorage.setItem('user', JSON.stringify(user));
      if (user.role === 'owner') navigate('/owner/report');
      else if (user.role === 'chef') navigate('/admin/chef');
      else if (user.role === 'stock_manager') navigate('/admin/stock');
      else navigate('/admin/dashboard');

    } catch (err) {
      alert("Login Gagal! Cek Username & Password.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-6 relative overflow-hidden font-sans uppercase">
      {/* Soft Red Decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] bg-red-100/50 blur-[100px] rounded-full"></div>

      <form onSubmit={handleLogin} className="relative z-10 bg-white p-8 md:p-12 rounded-[50px] border border-slate-100 w-full max-w-lg shadow-2xl shadow-slate-200">
        <div className="text-center mb-10">
          <div className="text-3xl font-black text-red-600 tracking-tighter mb-1">PRO<span className="text-slate-800">ACCESS.</span></div>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.4em]">Integrated Security Suite</p>
        </div>

        {/* --- PILIHAN ROLE (TIDAK TERJEPIT) --- */}
        <p className="text-[10px] font-black text-slate-400 mb-4 ml-2 tracking-widest italic">Pilih Hak Akses:</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10">
          {[
            { id: 'admin', label: 'Admin', icon: <LayoutGrid size={18}/> },
            { id: 'cashier', label: 'Cashier', icon: <User size={18}/> },
            { id: 'chef', label: 'Chef', icon: <UtensilsCrossed size={18}/> },
            { id: 'stock_manager', label: 'Stock', icon: <Box size={18}/> },
            { id: 'owner', label: 'Owner', icon: <ShieldCheck size={18}/> }
          ].map((item) => (
            <button 
              key={item.id} type="button" onClick={() => setRole(item.id)}
              className={`flex flex-col items-center justify-center gap-2 py-4 rounded-3xl border-2 transition-all duration-300 ${role === item.id ? 'border-red-600 bg-red-50 text-red-600 shadow-md' : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-red-200'}`}
            >
              {item.icon} <span className="text-[10px] font-black">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="space-y-4 px-2">
          <div className="relative">
            <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
            <input type="text" placeholder="Username" required className="w-full bg-slate-50 border border-slate-100 p-5 pl-12 rounded-3xl outline-none focus:border-red-600 text-slate-800 text-sm font-bold transition-all" onChange={e => setForm({...form, username: e.target.value})} />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
            <input type="password" placeholder="Password" required className="w-full bg-slate-50 border border-slate-100 p-5 pl-12 rounded-3xl outline-none focus:border-red-600 text-slate-800 text-sm font-bold transition-all" onChange={e => setForm({...form, password: e.target.value})} />
          </div>
        </div>

        <button className="w-full bg-red-600 text-white font-black py-6 rounded-[30px] mt-10 hover:bg-red-700 transition shadow-xl shadow-red-200 text-sm tracking-widest">
          LOG IN AS {role}
        </button>
      </form>
    </div>
  );
};

export default LoginPage;