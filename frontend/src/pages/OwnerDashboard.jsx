import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import {
  Landmark,
  ShoppingBag,
  AlertCircle,
  RefreshCw,
  Award,
  Filter,
  TrendingUp
} from 'lucide-react';

const OwnerDashboard = () => {
  const [report, setReport] = useState({
    revenue: 0,
    totalOrders: 0,
    pending: 0,
    bestSellers: []
  });

  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState({
    start: '',
    end: ''
  });

  const fetchData = async () => {
    setLoading(true);

    try {
      const url = `http://localhost:5000/api/order/report?start=${dateFilter.start}&end=${dateFilter.end}`;
      const res = await axios.get(url);

      setReport(res.data);
    } catch (err) {
      console.error('Gagal ambil laporan:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <RefreshCw
            className="animate-spin text-red-600"
            size={32}
          />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto pb-20 text-left font-sans">

        {/* HEADER */}
        <header className="mb-12 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
          <div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight uppercase italic text-slate-800 leading-none">
              FINANCIAL <span className="text-red-600">INTEL.</span>
            </h1>

            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-2 italic">
              Real-Time Revenue Intelligence
            </p>
          </div>

          {/* FILTER */}
          <div className="flex flex-col md:flex-row items-stretch gap-4 w-full lg:w-auto">
            <div className="flex-1 bg-white p-2 rounded-[30px] border border-slate-100 flex items-center gap-4 shadow-sm min-w-[320px]">
              <div className="flex-1 px-4 py-2">
                <p className="text-[9px] font-black text-slate-300 uppercase mb-1">
                  Start Date
                </p>

                <input
                  type="date"
                  className="w-full bg-transparent text-slate-700 font-bold outline-none text-xs"
                  onChange={(e) =>
                    setDateFilter({
                      ...dateFilter,
                      start: e.target.value
                    })
                  }
                />
              </div>

              <div className="w-[1px] h-8 bg-slate-100 shrink-0"></div>

              <div className="flex-1 px-4 py-2">
                <p className="text-[9px] font-black text-slate-300 uppercase mb-1">
                  End Date
                </p>

                <input
                  type="date"
                  className="w-full bg-transparent text-slate-700 font-bold outline-none text-xs"
                  onChange={(e) =>
                    setDateFilter({
                      ...dateFilter,
                      end: e.target.value
                    })
                  }
                />
              </div>
            </div>

            <button
              onClick={fetchData}
              className="bg-red-600 text-white p-5 rounded-[25px] shadow-lg shadow-red-100 hover:bg-red-700 active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              <Filter size={20} strokeWidth={3} />
            </button>
          </div>
        </header>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">

          {/* REVENUE */}
          <div className="bg-red-600 text-white p-10 rounded-[50px] shadow-xl relative overflow-hidden">
            <Landmark
              size={120}
              className="absolute -right-5 -bottom-5 opacity-10"
            />

            <div className="relative z-10">
              <p className="text-[10px] uppercase tracking-[0.3em] font-black mb-4 opacity-70 italic">
                Total Revenue
              </p>

              <h2 className="text-3xl md:text-4xl font-black tracking-tight italic break-words">
                Rp {Number(report.revenue).toLocaleString('id-ID')}
              </h2>
            </div>
          </div>

          {/* ORDERS */}
          <div className="bg-white border border-slate-100 rounded-[50px] p-10 shadow-sm">
            <ShoppingBag
              size={28}
              className="text-red-600 mb-8"
            />

            <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-black mb-2 italic">
              Total Orders
            </p>

            <h2 className="text-5xl font-black italic text-slate-800 leading-none">
              {report.totalOrders}
            </h2>
          </div>

          {/* PENDING */}
          <div className="bg-white border border-slate-100 rounded-[50px] p-10 shadow-sm">
            <AlertCircle
              size={28}
              className="text-yellow-500 mb-8"
            />

            <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-black mb-2 italic">
              Pending Orders
            </p>

            <h2 className="text-5xl font-black italic text-yellow-500 leading-none">
              {report.pending}
            </h2>
          </div>
        </div>

        {/* TOP SELLERS */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <Award
              size={20}
              className="text-red-600"
            />

            <h3 className="text-xs font-black uppercase tracking-[0.35em] text-slate-400 italic">
              Top Performance
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {report.bestSellers?.map((item, i) => (
              <div
                key={i}
                className="bg-white border border-slate-100 rounded-[45px] p-6 flex items-center gap-5 shadow-sm hover:shadow-md transition"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-24 rounded-[30px] object-cover"
                />

                <div className="flex-1 overflow-hidden">
                  <div className="mb-3">
                    <span className="bg-red-50 text-red-600 px-4 py-1 rounded-xl text-[10px] uppercase font-black italic border border-red-100">
                      Rank #{i + 1}
                    </span>
                  </div>

                  <h4 className="font-black text-slate-800 text-lg italic uppercase truncate">
                    {item.name}
                  </h4>

                  <p className="text-slate-400 text-xs font-black uppercase tracking-widest mt-2">
                    Sold
                  </p>

                  <div className="text-3xl font-black text-red-600 italic leading-none mt-1">
                    {item.total_sold}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FOOTER BANNER */}
        <div className="bg-white border border-slate-100 rounded-[50px] p-10 flex flex-col md:flex-row items-center gap-6 shadow-sm">
          <div className="bg-red-50 text-red-600 p-5 rounded-[25px] border border-red-100">
            <TrendingUp
              size={28}
              strokeWidth={3}
            />
          </div>

          <div className="text-left">
            <h4 className="font-black text-2xl italic uppercase text-slate-800 leading-none mb-2">
              Growth Analytics Active
            </h4>

            <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.15em] italic">
              Financial reporting reflects real-time
              transactions verified by cashier operations.
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default OwnerDashboard;