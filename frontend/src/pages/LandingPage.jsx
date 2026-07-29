import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import {
  Camera,
  Shield,
  Smartphone,
  Zap,
  ChevronRight,
  X,
  ArrowUpRight,
  ScanLine
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const [showScanner, setShowScanner] = useState(false);

  const startScanner = () => {
    setShowScanner(true);

    setTimeout(() => {
      const scanner = new Html5QrcodeScanner(
        'reader',
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        false
      );

      scanner.render(
        (decodedText) => {
          console.log('Isi QR Terbaca:', decodedText);

          let tableId = '';

          // QR berupa link dengan parameter table
          if (decodedText.includes('table=')) {
            tableId = decodedText
              .split('table=')[1]
              .split('&')[0];

            scanner.clear();
            setShowScanner(false);

            navigate(`/menu?table=${tableId}`);
          }

          // QR berupa angka biasa
          else if (
            !isNaN(decodedText.trim()) &&
            decodedText.trim() !== ''
          ) {
            tableId = decodedText.trim();

            scanner.clear();
            setShowScanner(false);

            navigate(`/menu?table=${tableId}`);
          }

          // QR berupa short URL
          else if (decodedText.startsWith('http')) {
            scanner.clear();
            setShowScanner(false);

            window.location.href = decodedText;
          }

          // Invalid
          else {
            alert(
              `Format QR tidak dikenal!\nIsi QR: "${decodedText}"`
            );

            scanner.clear();
            setShowScanner(false);
          }
        },
        () => {}
      );
    }, 300);
  };
  return (
    <div className="bg-[#f5f5f7] min-h-screen overflow-x-hidden text-slate-800 font-sans">

      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 w-full z-50 backdrop-blur-xl bg-white/80 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between">

          <div className="leading-none">
            <h1 className="text-2xl font-black italic uppercase tracking-tight">
              RESTO<span className="text-red-600">PRO.</span>
            </h1>

            <p className="text-[8px] text-slate-400 font-black tracking-[0.25em] uppercase italic mt-1">
              Digital Dining Intelligence
            </p>
          </div>

          <Link
            to="/login"
            className="bg-white border border-slate-100 px-6 py-3 rounded-[20px] font-black text-[10px] uppercase tracking-widest italic hover:bg-red-600 hover:text-white transition-all shadow-sm flex items-center gap-2"
          >
            Admin Access
            <ChevronRight size={16} />
          </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="min-h-screen flex items-center justify-center px-6 pt-32 pb-20 relative">

        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-red-100 rounded-full blur-[120px] opacity-50 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center relative z-10">

          {/* LEFT */}
          <div className="text-left">

            <span className="bg-red-50 border border-red-100 text-red-600 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.3em] italic inline-flex items-center gap-2 mb-8">
              <ScanLine size={14} />
              Smart Restaurant Experience
            </span>

            <h1 className="text-6xl md:text-8xl font-black leading-[0.85] tracking-tight uppercase italic text-slate-800">
              Scan.
              <br />
              Order.
              <br />
              <span className="text-red-600">
                Enjoy.
              </span>
            </h1>

            <p className="text-slate-500 text-sm md:text-lg mt-8 max-w-xl font-medium leading-relaxed">
              Experience modern dining with instant QR ordering.
              Fast, accurate and seamless restaurant experience
              without waiting for staff.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-10">

              <button
                onClick={startScanner}
                className="bg-red-600 text-white px-10 py-6 rounded-[30px] font-black italic uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-red-200 flex items-center justify-center gap-4"
              >
                <Camera size={24} strokeWidth={3} />
                Scan Table QR
              </button>

              <Link
                to="/menu?table=1"
                className="bg-white border border-slate-100 px-10 py-6 rounded-[30px] font-black italic uppercase tracking-widest hover:border-red-200 transition-all shadow-sm flex items-center justify-center gap-4"
              >
                Demo Menu
                <ArrowUpRight size={20} />
              </Link>
            </div>
          </div>

          {/* RIGHT */}
          {/* RIGHT - QR EXPERIENCE */} <div className="relative flex justify-center items-center"> {/* BACKGROUND GLOW */} <div className="absolute w-[450px] h-[450px] bg-red-100 rounded-full blur-[120px] opacity-50"></div> {/* MAIN EXPERIENCE */} <div className="relative w-full max-w-[500px] h-[500px] flex items-center justify-center"> {/* PHONE */} <div className="absolute right-0 bg-white border border-slate-100 shadow-2xl rounded-[55px] p-4 w-[280px] rotate-[8deg] hover:rotate-3 transition-all duration-500 z-20"> <div className="bg-[#f5f5f7] rounded-[40px] overflow-hidden h-[540px] relative"> {/* STATUS */} <div className="absolute top-5 left-5 right-5 z-10 flex justify-between items-center"> <div className="bg-red-600 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest italic shadow-lg"> Table 07 </div> <div className="bg-white px-4 py-2 rounded-full shadow-sm border border-slate-100 text-[10px] font-black uppercase italic text-slate-500"> Live </div> </div> {/* FOOD IMAGE */} <img src="https://images.unsplash.com/photo-1512058564366-18510be2db19?w=1200" alt="food" className="w-full h-[220px] object-cover" /> {/* MENU */} <div className="p-5 space-y-4"> <div> <p className="text-[9px] uppercase tracking-[0.3em] text-slate-400 font-black italic mb-2"> Featured Menu </p> <h3 className="text-3xl font-black italic uppercase leading-none text-slate-800"> Mie Aceh </h3> <span className="text-red-600 font-black text-xl italic"> Rp 25.000 </span> </div> <div className="bg-white rounded-[28px] p-5 border border-slate-100 shadow-sm"> <div className="flex justify-between items-center"> <div> <p className="text-[9px] uppercase tracking-widest text-slate-400 font-black"> Order Status </p> <h4 className="font-black italic text-slate-800 mt-1"> Preparing Kitchen </h4> </div> <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div> </div> </div> <button className="w-full bg-red-600 text-white py-5 rounded-[30px] font-black italic uppercase tracking-widest shadow-lg shadow-red-200"> Order Now </button> </div> </div> </div> {/* QR CARD */} <div className="absolute left-0 top-10 bg-white rounded-[45px] border border-slate-100 shadow-xl p-8 rotate-[-8deg] hover:rotate-[-2deg] transition-all duration-500 z-10"> <div className="text-center"> <div className="bg-slate-50 p-6 rounded-[30px] border border-slate-100 mb-5"> <img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=table=7" alt="qr" className="w-[180px] h-[180px]" /> </div> <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-black italic mb-2"> Scan Table </p> <h3 className="font-black text-2xl italic uppercase text-slate-800"> Table 07 </h3> </div> </div> {/* FLOW INDICATOR */} <div className="absolute left-[180px] top-[220px] z-30"> <div className="flex items-center gap-2"> <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div> <div className="w-16 border-t-[3px] border-dashed border-red-300"></div> <Camera size={28} className="text-red-600 animate-bounce" /> </div> </div> </div> </div>
        </div>
      </section>
      {/* FEATURES */} <section className="max-w-7xl mx-auto px-6 pb-24"> <div className="mb-10 text-left"> <h2 className="text-4xl md:text-6xl font-black tracking-tight italic uppercase text-slate-800 leading-none"> Why <span className="text-red-600">RestoPro.</span> </h2> <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-3 italic"> Built For Modern Restaurant Operations </p> </div> <div className="grid md:grid-cols-3 gap-8"> {[ { icon: <Zap size={28} />, title: 'Instant Access', desc: 'Guests instantly access the menu without applications or registration.' }, { icon: <Shield size={28} />, title: 'Realtime Sync', desc: 'Orders automatically sync with cashier and kitchen operations.' }, { icon: <Smartphone size={28} />, title: 'Mobile Optimized', desc: 'Premium mobile experience designed for speed and comfort.' } ].map((item, i) => ( <div key={i} className="bg-white border border-slate-100 rounded-[50px] p-10 shadow-sm hover:shadow-md transition-all group" > <div className="bg-red-50 text-red-600 p-5 rounded-[25px] inline-flex mb-8 border border-red-100 group-hover:scale-105 transition"> {item.icon} </div> <h3 className="text-2xl font-black italic uppercase text-slate-800 mb-4 leading-none"> {item.title} </h3> <p className="text-slate-500 text-sm leading-relaxed font-medium"> {item.desc} </p> </div> ))} </div> </section> {/* WHY SECTION */} <section className="py-24 border-y border-slate-100 bg-white"> <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-20 items-center"> <div> <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tight leading-[0.9] text-slate-800"> Dining. <br /> <span className="text-red-600"> Reimagined. </span> </h2> <div className="space-y-8 mt-12"> {[ { t: 'Reduce Waiting Time', d: 'Customers scan, browse and order in seconds.' }, { t: 'Real-Time Financial Analytics', d: 'Track orders and revenue instantly.' }, { t: 'Premium Guest Experience', d: 'Modern digital ordering without friction.' } ].map((item, i) => ( <div key={i} className="flex gap-5" > <div className="w-12 h-12 rounded-[20px] bg-red-50 border border-red-100 text-red-600 flex items-center justify-center font-black italic shrink-0"> {i + 1} </div> <div> <h4 className="font-black uppercase italic text-slate-800 text-sm tracking-wider"> {item.t} </h4> <p className="text-slate-500 mt-2 text-sm leading-relaxed"> {item.d} </p> </div> </div> ))} </div> </div> <div className="flex justify-center"> <div className="bg-[#f5f5f7] rounded-[60px] border border-slate-100 p-10 shadow-xl w-full max-w-md"> <div className="bg-white rounded-[40px] p-8 shadow-sm border border-slate-100"> <div className="flex justify-between items-center mb-8"> <h4 className="font-black uppercase italic text-slate-800"> Live Analytics </h4> <span className="bg-red-50 text-red-600 px-4 py-2 rounded-full text-[10px] uppercase font-black border border-red-100"> Active </span> </div> <div className="space-y-4"> <div className="bg-slate-50 rounded-[25px] p-5"> <p className="text-[10px] uppercase tracking-widest font-black text-slate-400"> Revenue </p> <h3 className="text-3xl font-black italic text-red-600 mt-2"> Rp 14.2M </h3> </div> <div className="bg-slate-50 rounded-[25px] p-5"> <p className="text-[10px] uppercase tracking-widest font-black text-slate-400"> Orders Today </p> <h3 className="text-3xl font-black italic text-slate-800 mt-2"> 187 </h3> </div> </div> </div> </div> </div> </div> </section> {/* FOOTER */} <footer className="pt-24 pb-10 px-6"> <div className="max-w-7xl mx-auto"> <div className="grid md:grid-cols-3 gap-16 mb-20"> <div> <h2 className="text-3xl font-black italic uppercase tracking-tight"> RESTO<span className="text-red-600">PRO.</span> </h2> <p className="text-slate-400 text-xs uppercase font-black tracking-[0.15em] mt-5 italic leading-relaxed max-w-sm"> Premium restaurant operating system built for modern hospitality experiences. </p> </div> <div> <h4 className="text-[10px] font-black uppercase tracking-[0.35em] text-red-600 italic mb-8"> Internal System </h4> <div className="space-y-4 text-xs uppercase font-black italic"> <Link to="/login" className="block text-slate-500 hover:text-red-600 transition" > Staff & Admin Portal </Link> <Link to="/menu?table=1" className="block text-slate-500 hover:text-red-600 transition" > Customer Demo </Link> <Link to="/admin/rekap" className="block text-slate-500 hover:text-red-600 transition" > Transaction Audit </Link> </div> </div> <div> <h4 className="text-[10px] font-black uppercase tracking-[0.35em] text-red-600 italic mb-8"> Restaurant Intelligence </h4> <div className="bg-white border border-slate-100 rounded-[35px] p-6 shadow-sm"> <p className="text-slate-500 text-xs font-medium leading-relaxed"> Seamless QR ordering system integrated with inventory, cashier and financial analytics. </p> </div> </div> </div> <div className="pt-10 border-t border-slate-100 text-center"> <span className="text-[9px] uppercase tracking-[0.5em] font-black italic text-slate-400"> © 2026 RESTOPRO • DIGITAL DINING INTELLIGENCE </span> </div> </div> </footer> {/* SCANNER MODAL */} {showScanner && ( <div className="fixed inset-0 z-[999] bg-black/50 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-300"> <div className="bg-white rounded-[50px] border border-slate-100 shadow-2xl p-8 w-full max-w-md relative"> <button onClick={() => setShowScanner(false)} className="absolute top-8 right-8 text-slate-400 hover:text-red-600 transition" > <X size={32} /> </button> <div className="text-center mb-8"> <h2 className="text-3xl font-black italic uppercase text-slate-800 leading-none"> Scan <span className="text-red-600">QR.</span> </h2> <p className="text-[10px] uppercase tracking-[0.3em] font-black text-slate-400 mt-3 italic"> Align QR code inside the frame </p> </div> <div id="reader" className="overflow-hidden rounded-[35px] border-2 border-red-100 shadow-sm" /> </div> </div> )} </div> ); }; export default LandingPage;