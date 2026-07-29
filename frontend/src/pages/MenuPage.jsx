import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  ShoppingBag, Trash2, ChevronDown, Plus, 
  UtensilsCrossed, CheckCircle, X, 
Search,
Activity,
RefreshCw,
Bell,
Info,
Minus,

} from 'lucide-react';

const MenuPage = () => {
  const [menus, setMenus] = useState([]);
  const [cart, setCart] = useState([]);
  const [showTopCart, setShowTopCart] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showTracking, setShowTracking] = useState(false);
  const [liveStatus, setLiveStatus] = useState(null);
  const [isTrackingLoading, setIsTrackingLoading] = useState(false);
  const [infoModal, setInfoModal] = useState({ show: false, title: '', message: '', type: 'info' });

const [showCallConfirm, setShowCallConfirm] = useState(false);

// PRODUCT MODAL
const [selectedProduct, setSelectedProduct] = useState(null);
const [qty, setQty] = useState(1);
const [note, setNote] = useState('');




  const params = new URLSearchParams(window.location.search);
  const table = params.get('table') || "1";

  const fetchMenus = () => {
    axios.get('http://localhost:5000/api/menu/with-availability').then(res => setMenus(res.data));
  };
  useEffect(() => { fetchMenus(); }, []);

  const fetchOrderStatus = useCallback(async (orderId) => {
    const res = await axios.get(`http://localhost:5000/api/order/status-check/${orderId}`);
    return res.data;
  }, []);

  // --- 🔄 FITUR AUTO-REFRESH STATUS (SANGAT PENTING) ---
  useEffect(() => {
    if (!showTracking) return undefined;

    const lastId = localStorage.getItem('lastOrderId');
    if (!lastId) return undefined;

    let isMounted = true;
    let syncWarningShown = false;

    const refreshStatus = async () => {
      try {
        const status = await fetchOrderStatus(lastId);
        if (!isMounted) return;

        syncWarningShown = false;
        setLiveStatus(status);
      } catch (err) {
        if (!isMounted) return;

        if (err.response?.status === 404) {
          localStorage.removeItem('lastOrderId');
          setLiveStatus(null);
          setShowTracking(false);
          setInfoModal({
            show: true,
            title: 'Order Tidak Ditemukan',
            message: 'Pesanan aktif sudah selesai atau tidak tersedia.',
            type: 'info'
          });
          return;
        }

        if (!syncWarningShown) {
          syncWarningShown = true;
          setInfoModal({
            show: true,
            title: 'Koneksi Bermasalah',
            message: 'Status pesanan belum bisa diperbarui. Coba lagi sebentar.',
            type: 'warning'
          });
        }
      }
    };

    refreshStatus();
    const interval = setInterval(refreshStatus, 5000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [showTracking, fetchOrderStatus]);

  const filteredMenus = menus.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchSearch && matchCategory;
  });

const addToCart = (
  item,
  quantity = 1,
  noteText = ''
) => {
  if (!item.is_available) return;

  const newItems = Array.from(
    { length: quantity },
    (_, index) => ({
      ...item,
      note: noteText,
      cartId:
        Date.now() +
        Math.random() +
        index
    })
  );

  setCart(prev => [
    ...prev,
    ...newItems
  ]);

  setSelectedProduct(null);
  setQty(1);
  setNote('');
};

  const removeFromCart = (cartId) => setCart(cart.filter(i => i.cartId !== cartId));
  const subTotal = cart.reduce((sum, item) => sum + Number(item.price), 0);
  const tax = subTotal * 0.1; 
  const totalPrice = subTotal + tax;

  const submitOrder = async () => {
    if (!customerInfo.name || !customerInfo.phone) return setInfoModal({show:true, title:'Input Required', message:'Isi Nama & WA!', type:'warning'});
    try {
      const res = await axios.post('http://localhost:5000/api/order/checkout', {
        customer_name: customerInfo.name, customer_phone: customerInfo.phone,
        table_number: table, total_price: totalPrice, items: cart
      });
      localStorage.setItem('lastOrderId', res.data.orderId);
      setCart([]); setCustomerInfo({ name: '', phone: '' });
      setShowTopCart(false);
      setLiveStatus({ id: res.data.orderId, status: 'pending', table_number: table });
      setShowTracking(true);
      fetchMenus();
    } catch (err) { alert("Gagal!"); }
  };

  const handleTrackOrder = async () => {
    const lastId = localStorage.getItem('lastOrderId');
    if (!lastId) return setInfoModal({ show: true, title: 'No Order', message: 'Belum ada pesanan aktif.', type: 'warning' });

    setIsTrackingLoading(true);
    try {
      const status = await fetchOrderStatus(lastId);
      setLiveStatus(status);
      setShowTracking(true);
    } catch (err) { 
      if (err.response?.status !== 404) {
        setInfoModal({
          show: true,
          title: 'Koneksi Bermasalah',
          message: 'Status pesanan belum bisa dicek. Pastikan server berjalan.',
          type: 'warning'
        });
        return;
      }

        localStorage.removeItem('lastOrderId');
        setLiveStatus(null);
        setInfoModal({ show: true, title: 'Order Tidak Ditemukan', message: 'Pesanan aktif sudah selesai atau tidak tersedia.', type: 'info' }); 
    } finally {
      setIsTrackingLoading(false);
    }
  };

  const processCallWaiter = async () => {
    try {
      await axios.post('http://localhost:5000/api/order/call-waiter', { table_number: table });
      setShowCallConfirm(false);
      setInfoModal({ show: true, title: 'Sent!', message: 'Pelayan segera datang.', type: 'info' });
    } catch (err) { alert("Gagal!"); }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-800 pb-32 uppercase font-sans selection:bg-red-600 selection:text-white">
      
      {/* 1. TOP DRAWER (KERANJANG) */}
      <div className={`fixed top-0 left-0 w-full z-[100] bg-gradient-to-r from-red-600 to-rose-500 text-white transition-all duration-500 ${showTopCart ? 'max-h-screen shadow-2xl' : 'max-h-[64px] overflow-hidden'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col cursor-pointer" onClick={() => setShowTopCart(!showTopCart)}>
          <div className="flex justify-between items-center h-8">
            <div className="flex items-center gap-3"><ShoppingBag size={24} /> <span className="font-black text-xs uppercase italic">Review Order ({cart.length})</span></div>
            <div className="flex items-center gap-4"><span className="font-black text-xl italic uppercase">Rp {totalPrice.toLocaleString()}</span> <ChevronDown className={showTopCart ? 'rotate-180 transition' : 'transition'}/></div>
          </div>
          {showTopCart && (
            <div className="mt-10 space-y-6 pb-12 max-w-2xl mx-auto w-full text-left" onClick={(e) => e.stopPropagation()}>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="text" placeholder="Nama" className="w-full bg-white/20 border border-white/20 p-5 rounded-3xl outline-none placeholder:text-white/60 focus:bg-white/30 text-white" value={customerInfo.name} onChange={e => setCustomerInfo({...customerInfo, name: e.target.value})} />
                  <input type="tel" placeholder="WhatsApp" className="w-full bg-white/10 border border-white/20 p-5 rounded-3xl outline-none placeholder:text-white/60 focus:bg-white/30 text-white" value={customerInfo.phone} onChange={e => setCustomerInfo({...customerInfo, phone: e.target.value})} />
               </div>
               <div className="max-h-60 overflow-auto no-scrollbar bg-white/10 p-4 rounded-3xl space-y-2 font-black italic">
                 {cart.map(i => <div key={i.cartId} className="flex justify-between items-center bg-white/5 p-4 rounded-[20px] text-sm"><span>{i.name}</span><button onClick={() => removeFromCart(i.cartId)} className="text-white/60"><Trash2 size={18}/></button></div>)}
               </div>
               <div className="border-t border-white/20 pt-6 flex flex-col font-black text-[10px] tracking-widest italic opacity-80 uppercase">
                  <div className="flex justify-between"><span>Subtotal</span><span>Rp {subTotal.toLocaleString()}</span></div>
                  <div className="flex justify-between mt-1"><span>Pajak (10%)</span><span>Rp {tax.toLocaleString()}</span></div>
                </div>
               <button onClick={submitOrder} className="w-full bg-white text-red-600 font-black py-6 rounded-[30px] shadow-2xl uppercase tracking-tighter text-xl italic active:scale-95 transition">Pesan Sekarang</button>
          </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-28 text-center md:text-left">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-12">
          <div>
            <h1 className="text-5xl md:text-7xl font-black text-slate-800 tracking-tighter italic uppercase leading-none">Gampoeng <br/><span className="text-red-600">Aceh.</span></h1>
            <p className="text-[10px] md:text-xs font-black text-slate-400 mt-3 italic uppercase tracking-[0.4em]">Meja Nomor {table}</p>
          </div>
          <div className="flex flex-col gap-4 w-full md:w-80">
            <button onClick={handleTrackOrder} disabled={isTrackingLoading} className="w-full bg-white border border-red-100 py-4 rounded-3xl flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-red-600 shadow-sm transition hover:shadow-md disabled:opacity-60 disabled:cursor-wait">
              {isTrackingLoading ? <RefreshCw size={18} className="animate-spin" /> : <Activity size={18} />}
              {isTrackingLoading ? 'Mengecek...' : 'Lacak Status'}
            </button>
            <div className="relative group"><Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} /><input type="text" placeholder="Cari Mie..." className="w-full bg-white border border-slate-100 p-5 pl-14 rounded-3xl outline-none focus:border-red-600 transition text-sm font-bold shadow-sm" onChange={(e) => setSearchTerm(e.target.value)} /></div>
          </div>
        </header>

        {/* Categories */}
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-10 whitespace-nowrap justify-center md:justify-start">
          {['all', 'makanan', 'minuman', 'snack', 'dessert'].map(cat => (
            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border shrink-0 ${selectedCategory === cat ? 'bg-red-600 text-white border-red-600 shadow-lg scale-105' : 'bg-white text-slate-400 border-slate-100'}`}>{cat}</button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 pb-20">
          {filteredMenus.map(item => (
            <div key={item.id} className={`group bg-white border border-slate-50 rounded-[45px] overflow-hidden transition-all duration-500 ${!item.is_available ? 'opacity-40 grayscale' : 'hover:shadow-2xl hover:-translate-y-2 shadow-sm'}`}>
              <div className="relative h-64 overflow-hidden cursor-pointer" onClick={() => setSelectedProduct(item)}>
                <img src={item.image} alt="" className="w-full h-full object-cover transition duration-1000 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-80"></div>
                {!item.is_available && <div className="absolute inset-0 flex items-center justify-center bg-white/20 backdrop-blur-[4px]"><span className="bg-red-600 text-white px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-xl leading-none">Habis</span></div>}
                
                <div className="absolute bottom-6 left-8 right-8 flex justify-between items-end text-left">
                   <div className="overflow-hidden pr-4">
                      <p className="text-[9px] font-black text-red-500 uppercase mb-1 italic">{item.category}</p>
                      <h3 className="text-xl font-black text-white uppercase italic truncate mb-2">{item.name}</h3>
                      <p className="text-white font-black italic text-base mb-2 tracking-tighter">Rp {item.price.toLocaleString()}</p>
                      <span className="text-[10px] font-black text-red-100 bg-red-600/60 px-2 py-0.5 rounded-md italic tracking-widest">
                        Stok: {item.calculated_stock} Porsi
                      </span>
                   </div>
                   {item.is_available && (
                      <button onClick={(e) => { e.stopPropagation(); addToCart(item); }} className="bg-red-600 text-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl border-2 border-white/20 active:scale-90 transition transform hover:scale-110">
                        <Plus size={32} strokeWidth={4} />
                      </button>
                   )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {infoModal.show && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-xl text-slate-800">
          <div className="bg-white p-8 rounded-[38px] border border-slate-100 w-full max-w-sm relative text-center shadow-2xl animate-in zoom-in duration-300">
            <button onClick={() => setInfoModal({ ...infoModal, show: false })} className="absolute top-6 right-6 text-slate-300 hover:text-slate-800 transition p-2">
              <X size={24} />
            </button>
            <div className={`w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-6 ${infoModal.type === 'warning' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
              {infoModal.type === 'warning' ? <Info size={30} /> : <CheckCircle size={30} />}
            </div>
            <h2 className="text-2xl font-black italic uppercase tracking-tighter text-slate-900 mb-3">
              {infoModal.title}
            </h2>
            <p className="text-xs font-bold text-slate-400 normal-case leading-6 px-3">
              {infoModal.message}
            </p>
            <button onClick={() => setInfoModal({ ...infoModal, show: false })} className="w-full bg-red-600 text-white font-black py-4 rounded-2xl mt-8 text-[10px] uppercase tracking-widest italic shadow-lg shadow-red-100 transition active:scale-95">
              OK
            </button>
          </div>
        </div>
      )}

      {/* --- 🔄 TRACKING MODAL (DIPERBAIKI UNTUK 6 STATUS) --- */}
      {showTracking && liveStatus && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-xl text-slate-800 text-left">
          <div className="bg-white p-10 rounded-[50px] border border-slate-100 w-full max-w-sm relative shadow-2xl animate-in zoom-in duration-300">
            <button onClick={() => setShowTracking(false)} className="absolute top-8 right-8 text-slate-300 hover:text-slate-800 transition p-2"><X size={28}/></button>
            <h2 className="text-3xl font-black italic text-red-600 uppercase mb-10 tracking-tighter">Status.</h2>
            
            <div className="space-y-12 relative before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100 pl-2">
              
              {/* STEP 1: RECEIVED (Status: pending, validated) */}
              <div className="flex items-center gap-6 relative z-10">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${['pending', 'validated', 'cooking', 'finished', 'ready_to_serve', 'done'].includes(liveStatus.status) ? 'bg-red-600 border-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]' : 'bg-white border-slate-100 text-slate-200'}`}><CheckCircle size={16} strokeWidth={3} /></div>
                <p className={`text-xs font-black uppercase tracking-widest ${['pending', 'validated'].includes(liveStatus.status) ? 'text-red-600 animate-pulse' : 'text-slate-400'}`}>Diterima</p>
              </div>

              {/* STEP 2: COOKING (Status: cooking, finished) */}
              <div className="flex items-center gap-6 relative z-10">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${['cooking', 'finished', 'ready_to_serve', 'done'].includes(liveStatus.status) ? 'bg-red-600 border-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]' : 'bg-white border-slate-100 text-slate-200'}`}><RefreshCw size={16} strokeWidth={3} className={liveStatus.status === 'cooking' ? "animate-spin" : ""} /></div>
                <p className={`text-xs font-black uppercase tracking-widest ${['cooking', 'finished'].includes(liveStatus.status) ? 'text-red-600 animate-pulse' : 'text-slate-400'}`}>Dimasak</p>
              </div>

              {/* STEP 3: READY (Status: ready_to_serve, done) */}
              <div className="flex items-center gap-6 relative z-10">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${['ready_to_serve', 'done'].includes(liveStatus.status) ? 'bg-red-600 border-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]' : 'bg-white border-slate-100 text-slate-200'}`}><UtensilsCrossed size={16} strokeWidth={3} /></div>
                <p className={`text-xs font-black uppercase tracking-widest ${['ready_to_serve', 'done'].includes(liveStatus.status) ? 'text-red-600' : 'text-slate-400'} ${liveStatus.status === 'ready_to_serve' ? 'animate-bounce' : ''}`}>Siap Saji</p>
              </div>
            </div>

            {liveStatus.status === 'done' ? (
               <button onClick={() => { localStorage.removeItem('lastOrderId'); setShowTracking(false); }} className="w-full bg-red-600 text-white font-black py-4 rounded-2xl mt-12 text-[10px] uppercase tracking-widest italic shadow-lg shadow-red-100 transition active:scale-95">Selesaikan Sesi</button>
            ) : (
               <p className="mt-10 text-[9px] font-black text-slate-300 uppercase tracking-widest text-center animate-pulse">Monitoring Live Order...</p>
            )}
          </div>
        </div>
      )}
      

 {/* PRODUCT DETAIL MODAL */}
{selectedProduct && (
  <div
    className="
    fixed inset-0 z-[400]
    bg-slate-950/70 backdrop-blur-md
    flex items-center justify-center
    p-3
    animate-in fade-in duration-300
    "
  >
    <div
      className="
      relative
      bg-[#FAFAFA]
      w-full
      max-w-[360px]
      rounded-[34px]
      overflow-hidden
      shadow-[0_25px_90px_rgba(0,0,0,0.35)]
      animate-in zoom-in duration-300
      "
    >
      {/* CLOSE */}
      <button
        onClick={() => {
          setSelectedProduct(null);
          setQty(1);
          setNote("");
        }}
        className="
        absolute top-4 right-4 z-30
        bg-white/15 backdrop-blur-md
        border border-white/20
        w-11 h-11 rounded-full
        flex items-center justify-center
        text-white
        "
      >
        <X size={20} />
      </button>

      {/* HERO IMAGE */}
      <div className="relative h-[155px] overflow-hidden">
        <img
          src={selectedProduct.image}
          alt=""
          className="w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

        <div className="absolute bottom-4 left-5 right-5 text-left text-white">
          <span
            className="
            bg-red-600
            px-3 py-1
            rounded-full
            text-[8px]
            font-black
            uppercase
            tracking-widest
            italic
            "
          >
            {selectedProduct.category}
          </span>

          <h2
            className="
            text-[34px]
            font-black
            italic
            uppercase
            tracking-[-0.04em]
            leading-[0.9]
            mt-2
            line-clamp-2
            "
          >
            {selectedProduct.name}
          </h2>

          <p className="text-red-300 text-lg font-black italic mt-1">
            Rp {Number(selectedProduct.price).toLocaleString()}
          </p>
        </div>
      </div>

      {/* CONTENT */}
      <div className="px-5 pt-4 pb-5 space-y-3">

        {/* DESKRIPSI */}
        <div className="text-left">
          <p
            className="
            text-[9px]
            font-black
            uppercase
            tracking-[0.18em]
            text-slate-400
            italic
            mb-2
            "
          >
            Deskripsi Menu
          </p>

          <div
            className="
            bg-slate-100
            rounded-[20px]
            px-4 py-3
            text-[13px]
            text-slate-600
            font-semibold
            normal-case
            leading-5
            "
          >
            {selectedProduct.description ||
              "Menu spesial dengan cita rasa khas restoran kami."}
          </div>
        </div>

        {/* STOCK */}
        <div
          className="
          bg-red-50
          border border-red-100
          rounded-[22px]
          px-4 py-3
          text-left
          "
        >
          <p
            className="
            text-[8px]
            font-black
            uppercase
            tracking-[0.18em]
            text-red-600
            italic
            mb-1
            "
          >
            Ketersediaan
          </p>

          <h4 className="font-black text-[15px] italic text-slate-800 uppercase">
            {selectedProduct.calculated_stock} Porsi Tersedia
          </h4>
        </div>

        {/* NOTE */}
        <div className="text-left">
          <label
            className="
            text-[9px]
            font-black
            uppercase
            tracking-[0.18em]
            text-slate-400
            italic
            block mb-2
            "
          >
            Catatan Pesanan
          </label>

          <textarea
            rows={2}
            placeholder="Contoh: pedas level 3, tanpa bawang..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="
            w-full
            bg-white
            border border-slate-200
            rounded-[20px]
            px-4 py-3
            outline-none
            resize-none
            focus:border-red-600
            transition
            font-semibold
            text-[13px]
            "
          />
        </div>

        {/* FOOTER */}
        <div className="flex items-end justify-between pt-1">

          {/* QTY */}
          <div className="text-left">
            <p
              className="
              text-[8px]
              font-black
              uppercase
              tracking-[0.18em]
              text-slate-400
              italic
              mb-2
              "
            >
              Jumlah
            </p>

            <div className="flex items-center gap-2">

              <button
                onClick={() =>
                  qty > 1 && setQty(qty - 1)
                }
                className="
                w-11 h-11
                rounded-[16px]
                bg-slate-100
                flex items-center justify-center
                active:scale-95
                transition
                "
              >
                <Minus size={18} />
              </button>

              <span className="text-[36px] font-black italic w-10 text-center text-slate-900">
                {qty}
              </span>

              <button
                onClick={() =>
                  qty < selectedProduct.calculated_stock &&
                  setQty(qty + 1)
                }
                className="
                w-11 h-11
                rounded-[16px]
                bg-red-600
                text-white
                flex items-center justify-center
                shadow-lg shadow-red-200
                active:scale-95
                transition
                "
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          {/* TOTAL */}
          <div className="text-right">
            <p
              className="
              text-[8px]
              font-black
              uppercase
              tracking-[0.18em]
              text-slate-400
              italic
              mb-1
              "
            >
              Total
            </p>

            <h3 className="text-[20px] font-black italic text-red-600">
              Rp {(selectedProduct.price * qty).toLocaleString()}
            </h3>
          </div>
        </div>

        {/* BUTTON */}
        <button
          onClick={() =>
            addToCart(
              selectedProduct,
              qty,
              note
            )
          }
          className="
          w-full
          bg-red-600
          text-white
          font-black
          py-4
          rounded-[22px]
          text-[15px]
          uppercase
          italic
          tracking-tight
          shadow-lg
          shadow-red-200
          active:scale-95
          transition
          mt-1
          "
        >
          Tambah {qty} Pesanan
        </button>
      </div>
    </div>
  </div>
)}


      {showCallConfirm && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-xl text-slate-800">
          <div className="bg-white p-8 rounded-[38px] border border-slate-100 w-full max-w-sm relative text-center shadow-2xl animate-in zoom-in duration-300">
            <button onClick={() => setShowCallConfirm(false)} className="absolute top-6 right-6 text-slate-300 hover:text-slate-800 transition p-2">
              <X size={24} />
            </button>
            <div className="w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-6 bg-red-50 text-red-600 border border-red-100">
              <Bell size={30} />
            </div>
            <h2 className="text-2xl font-black italic uppercase tracking-tighter text-slate-900 mb-3">
              Panggil Pelayan?
            </h2>
            <p className="text-xs font-bold text-slate-400 normal-case leading-6 px-3">
              Pelayan akan menerima panggilan dari meja {table}.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-8">
              <button onClick={() => setShowCallConfirm(false)} className="w-full bg-slate-100 text-slate-400 font-black py-4 rounded-2xl text-[10px] uppercase tracking-widest italic transition active:scale-95">
                Batal
              </button>
              <button onClick={processCallWaiter} className="w-full bg-red-600 text-white font-black py-4 rounded-2xl text-[10px] uppercase tracking-widest italic shadow-lg shadow-red-100 transition active:scale-95">
                Panggil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING BUTTONS */}
      <div className="fixed bottom-8 right-8 z-[110] flex items-center gap-4 group">
        <button onClick={() => setShowCallConfirm(true)} className="bg-red-600 text-white w-16 h-16 md:w-20 md:h-20 rounded-full shadow-2xl shadow-red-200 flex items-center justify-center animate-bounce border-4 border-white active:scale-90 transition-all shrink-0"><Bell size={32} /></button>
      </div>

    </div>
  );
};

export default MenuPage;
