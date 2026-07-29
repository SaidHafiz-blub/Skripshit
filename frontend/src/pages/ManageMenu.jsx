import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import { 
  Plus, Trash2, Edit3, X, Save, Box, Upload, 
  Utensils, DollarSign, ChevronDown, Tag, ImageIcon
} from 'lucide-react';

const ManageMenu = () => {
  // --- STATES ---
  const [menus, setMenus] = useState([]);
  const [formData, setFormData] = useState({ name: '', price: '', image: '', category: 'makanan' });
  const [editingMenu, setEditingMenu] = useState(null);
  
  // State untuk Dropdown Custom
  const [isDropOpen, setIsDropOpen] = useState(false);
  const [isEditDropOpen, setIsEditDropOpen] = useState(false);
  const categories = ['makanan', 'minuman', 'snack', 'dessert'];

  // --- FETCH DATA ---
  const fetchMenus = () => axios.get('http://localhost:5000/api/menu').then(res => setMenus(res.data));
  useEffect(() => { fetchMenus(); }, []);

  // --- LOGIKA FILE UPLOAD (BASE64) ---
  const handleFile = (e, target = 'add') => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      if(target === 'add') setFormData({...formData, image: reader.result});
      else setEditingMenu({...editingMenu, image: reader.result});
    };
    if(file) reader.readAsDataURL(file);
  };

  // --- FUNGSI TAMBAH ---
  const handleAdd = async (e) => {
    e.preventDefault();
    if(!formData.image) return alert("Pilih foto menu terlebih dahulu!");
    try {
      await axios.post('http://localhost:5000/api/menu/add', formData);
      setFormData({ name: '', price: '', image: '', category: 'makanan' });
      fetchMenus();
    } catch (err) { alert("Gagal menambahkan menu."); }
  };

  // --- FUNGSI UPDATE ---
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/menu/update/${editingMenu.id}`, editingMenu);
      setEditingMenu(null);
      fetchMenus();
    } catch (err) { alert("Gagal memperbarui menu."); }
  };

  // --- FUNGSI UBAH STOK ---
  const toggleStatus = async (item) => {
    const newStatus = item.status === 'tersedia' ? 'habis' : 'tersedia';
    await axios.put(`http://localhost:5000/api/menu/update/${item.id}`, { ...item, status: newStatus });
    fetchMenus();
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto pb-20 font-sans">
        
        {/* --- HEADER --- */}
        <header className="mb-10 text-left">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-slate-800 uppercase leading-none">
            MANAGE <span className="text-red-600 italic">MENU.</span>
          </h1>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.4em] mt-2 italic">Product Inventory Intelligence</p>
        </header>

        {/* --- FORM INPUT MENU BARU (CLEAN WHITE) --- */}
        <form onSubmit={handleAdd} className="bg-white p-6 md:p-10 rounded-[50px] border border-slate-100 mb-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-end shadow-xl shadow-slate-100">
          
          <div className="space-y-2 text-left">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">Nama Menu</label>
            <div className="relative">
              <Utensils className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input type="text" placeholder="Nama..." className="w-full bg-slate-50 border border-slate-100 p-4 pl-12 rounded-2xl outline-none focus:border-red-500 text-sm font-bold text-slate-700 transition-all" 
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
            </div>
          </div>

          <div className="space-y-2 text-left">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">Harga</label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input type="number" placeholder="Rp" className="w-full bg-slate-50 border border-slate-100 p-4 pl-12 rounded-2xl outline-none focus:border-red-500 text-sm font-bold text-slate-700 transition-all" 
                value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
            </div>
          </div>

          <div className="space-y-2 text-left relative">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">Kategori</label>
            <div onClick={() => setIsDropOpen(!isDropOpen)} className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl flex justify-between items-center cursor-pointer hover:border-red-500 transition-all">
              <span className="text-xs font-black uppercase text-slate-700">{formData.category}</span>
              <ChevronDown size={18} className={`text-slate-300 transition ${isDropOpen ? 'rotate-180' : ''}`} />
            </div>
            {isDropOpen && (
              <div className="absolute top-full left-0 w-full mt-2 bg-white border border-slate-100 rounded-2xl overflow-hidden z-50 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
                {categories.map(cat => (
                  <div key={cat} onClick={() => { setFormData({...formData, category: cat}); setIsDropOpen(false); }} className="p-4 text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white cursor-pointer border-b border-slate-50 last:border-none transition-colors">{cat}</div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2 text-left">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">Foto</label>
            <label className="flex items-center justify-center gap-2 w-full bg-slate-50 border-2 border-dashed border-slate-200 p-4 rounded-2xl cursor-pointer hover:border-red-500 transition-all group">
              <Upload size={16} className="text-slate-400 group-hover:text-red-500" />
              <span className="text-[10px] font-black uppercase text-slate-400 group-hover:text-slate-700 truncate">{formData.image ? "Gambar Ok!" : "Upload"}</span>
              <input type="file" className="hidden" onChange={(e) => handleFile(e, 'add')} accept="image/*" />
            </label>
          </div>

          <button className="bg-red-600 text-white font-black h-[54px] rounded-2xl flex items-center justify-center gap-2 hover:bg-red-700 active:scale-95 transition-all shadow-lg shadow-red-100 text-xs tracking-widest uppercase italic">
            <Plus size={18} strokeWidth={3} /> TAMBAHKAN
          </button>
        </form>

        {/* --- LIST MENU --- */}
        <div className="grid grid-cols-1 gap-6">
          {menus.map(item => (
            <div key={item.id} className={`group bg-white p-6 rounded-[45px] border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6 transition-all duration-500 hover:shadow-2xl hover:shadow-red-50 ${item.status === 'habis' ? 'opacity-40' : ''}`}>
              <div className="flex items-center gap-6 w-full overflow-hidden">
                <img src={item.image} className="w-24 h-24 rounded-[30px] object-cover border-4 border-slate-50 shadow-md shrink-0" alt={item.name} />
                <div className="text-left overflow-hidden pr-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-100 italic">{item.category}</span>
                  </div>
                  <h4 className="font-black text-2xl text-slate-800 tracking-tighter uppercase leading-none mb-1 italic truncate">{item.name}</h4>
                  <p className="text-slate-400 font-bold text-lg leading-none italic">Rp {Number(item.price).toLocaleString('id-ID')}</p>
                </div>
              </div>

              <div className="flex gap-3 w-full sm:w-auto shrink-0 border-t border-slate-50 sm:border-none pt-6 sm:pt-0">
                <button onClick={() => toggleStatus(item)} className="flex-1 sm:flex-none p-5 bg-slate-50 text-blue-500 rounded-[24px] hover:bg-blue-50 transition-all active:scale-90 border border-slate-100 shadow-sm"><Box size={22} /></button>
                <button onClick={() => setEditingMenu(item)} className="flex-1 sm:flex-none p-5 bg-slate-50 text-amber-500 rounded-[24px] hover:bg-amber-50 transition-all active:scale-90 border border-slate-100 shadow-sm"><Edit3 size={22} /></button>
                <button onClick={() => axios.delete(`http://localhost:5000/api/menu/${item.id}`).then(() => fetchMenus())} className="flex-1 sm:flex-none p-5 bg-slate-50 text-red-500 rounded-[24px] hover:bg-red-50 transition-all active:scale-90 border border-slate-100 shadow-sm"><Trash2 size={22} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* --- MODAL EDIT (CLEAN WHITE) --- */}
      {editingMenu && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <form onSubmit={handleUpdate} className="bg-white p-10 md:p-14 rounded-[60px] border border-slate-100 w-full max-w-lg relative shadow-2xl animate-in zoom-in duration-300 overflow-y-auto max-h-[90vh] no-scrollbar text-left">
            <button type="button" onClick={() => setEditingMenu(null)} className="absolute top-10 right-10 text-slate-300 hover:text-slate-800 transition"><X size={32}/></button>
            <h2 className="text-4xl font-black text-slate-800 italic uppercase tracking-tighter leading-none mb-10">EDIT <span className="text-red-600">CONTENT.</span></h2>
            
            <div className="space-y-6">
              <input type="text" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-3xl outline-none focus:border-red-500 text-sm font-bold uppercase italic" value={editingMenu.name} onChange={e => setEditingMenu({...editingMenu, name: e.target.value})} />
              <input type="number" className="w-full bg-slate-50 border border-slate-100 p-5 rounded-3xl outline-none focus:border-red-500 text-sm font-bold" value={editingMenu.price} onChange={e => setEditingMenu({...editingMenu, price: e.target.value})} />
              
              <div className="relative">
                <div onClick={() => setIsEditDropOpen(!isEditDropOpen)} className="w-full bg-slate-50 border border-slate-100 p-5 rounded-3xl flex justify-between items-center cursor-pointer hover:border-red-500 transition">
                   <span className="text-sm font-black uppercase text-slate-700">{editingMenu.category}</span>
                   <ChevronDown size={20} className={`text-slate-300 transition ${isEditDropOpen ? 'rotate-180' : ''}`} />
                </div>
                {isEditDropOpen && (
                  <div className="absolute bottom-full left-0 w-full mb-2 bg-white border border-slate-100 rounded-3xl overflow-hidden z-[210] shadow-2xl">
                    {categories.map(cat => (
                      <div key={cat} onClick={() => { setEditingMenu({...editingMenu, category: cat}); setIsEditDropOpen(false); }} className="p-5 text-xs font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-colors border-b border-slate-50 last:border-none">{cat}</div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-center justify-center gap-3 w-full bg-slate-50 border-2 border-dashed border-slate-200 p-6 rounded-3xl cursor-pointer hover:border-red-500 transition-all">
                <Upload size={20} className="text-slate-400" />
                <span className="text-xs font-black uppercase text-slate-400">Ganti Foto Menu</span>
                <input type="file" className="hidden" onChange={(e) => handleFile(e, 'edit')} accept="image/*" />
              </label>

              <button className="w-full bg-red-600 text-white font-black py-6 rounded-[35px] flex items-center justify-center gap-3 shadow-xl shadow-red-200 mt-6 uppercase tracking-tighter text-lg italic active:scale-95 transition-all">
                <Save size={24}/> Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
};

export default ManageMenu;