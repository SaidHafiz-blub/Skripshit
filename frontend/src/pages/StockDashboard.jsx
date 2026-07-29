import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import {
  Package,
  Plus,
  Trash2,
  ShoppingCart,
  RefreshCw,
  Calendar,
  Eye,
  X
} from 'lucide-react';

const StockDashboard = () => {
  const [ingredients, setIngredients] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);

  const [purchaseDate, setPurchaseDate] =
    useState('');

  const [selectedIng, setSelectedIng] =
    useState('');

  const [inputQty, setInputQty] =
    useState('');

  const [draftList, setDraftList] =
    useState([]);

  const [selectedHistory, setSelectedHistory] =
    useState(null);

    const [successPopup, setSuccessPopup] =
  useState(false);

  const fetchData = async () => {
    setLoading(true);

    try {
      const resI = await axios.get(
        'http://localhost:5000/api/menu/ingredients'
      );

      const resB = await axios.get(
        'http://localhost:5000/api/menu/ingredients/batches'
      );

      setIngredients(resI.data);
      setBatches(resB.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addToDraft = () => {
    if (!selectedIng || !inputQty) {
      return alert(
        'Pilih bahan & jumlah!'
      );
    }

    const ing = ingredients.find(
      (i) => i.id == selectedIng
    );

    setDraftList([
      ...draftList,
      {
        ingredient_id: selectedIng,
        name: ing.name,
        qty: inputQty,
        unit: ing.unit
      }
    ]);

    setSelectedIng('');
    setInputQty('');
  };

  const submitBelanjaan = async () => {
    if (
      draftList.length === 0 ||
      !purchaseDate
    ) {
      return alert(
        'Lengkapi list & tanggal!'
      );
    }

    await axios.post(
      'http://localhost:5000/api/menu/ingredients/batch-bulk',
      {
        purchase_date: purchaseDate,
        items: draftList
      }
    );

    setDraftList([]);
    setPurchaseDate('');

    fetchData();

    setSuccessPopup(true);

setTimeout(() => {
  setSuccessPopup(false);
}, 2500);
  };

  const groupedBatches =
    batches.reduce((acc, b) => {
      const d = new Date(
        b.purchase_date
      ).toLocaleDateString('id-ID');

      if (!acc[d]) acc[d] = [];

      acc[d].push(b);

      return acc;
    }, {});

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto pb-20 text-left">

        {/* HEADER */}
        <header className="mb-10 flex justify-between items-end">

          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-black italic mb-2">
              CONTROL UNIT
            </p>

            <h1 className="text-4xl md:text-6xl font-black italic uppercase tracking-tight">
              <span className="text-red-600">
                Gudang
              </span>{' '}
              <span className="text-slate-800">
                Inventory.
              </span>
            </h1>
          </div>

          <button
            onClick={fetchData}
            className={`
              p-4 bg-white rounded-[24px]
              border shadow-sm
              hover:scale-105
              transition
              ${
                loading
                  ? 'animate-spin'
                  : ''
              }
            `}
          >
            <RefreshCw
              size={22}
              className="text-red-600"
            />
          </button>
        </header>

        {/* TOP */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">

          {/* FORM */}
          <div className="bg-white p-8 rounded-[45px] border shadow-xl h-fit">

            <h3 className="text-[11px] text-red-600 tracking-[0.3em] uppercase font-black italic mb-6">
              Buat List Belanja
            </h3>

            <div className="space-y-4">

              <input
                type="date"
                className="w-full bg-slate-50 border p-4 rounded-[22px] outline-none font-black italic"
                value={purchaseDate}
                onChange={(e) =>
                  setPurchaseDate(
                    e.target.value
                  )
                }
              />

              <select
                className="w-full bg-slate-50 border p-4 rounded-[22px] outline-none font-black italic"
                value={selectedIng}
                onChange={(e) =>
                  setSelectedIng(
                    e.target.value
                  )
                }
              >
                <option value="">
                  Pilih Bahan
                </option>

                {ingredients.map((i) => (
                  <option
                    key={i.id}
                    value={i.id}
                  >
                    {i.name}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="JUMLAH"
                className="w-full bg-slate-50 border p-4 rounded-[22px] outline-none font-black italic"
                value={inputQty}
                onChange={(e) =>
                  setInputQty(
                    e.target.value
                  )
                }
              />

              <button
                onClick={addToDraft}
                className="w-full bg-slate-900 text-white py-4 rounded-[24px] flex items-center justify-center gap-2 uppercase font-black italic hover:scale-[1.02] transition"
              >
                <Plus size={18} />
                Tambah Ke List
              </button>
            </div>
          </div>

          
{/* ANALYTICS */}
<div className="lg:col-span-2 bg-white rounded-[45px] border shadow-xl p-8">

  {/* HEADER */}
  <div className="flex justify-between items-start mb-7">

    <div>
      <p className="text-[10px] uppercase tracking-[0.3em] text-red-600 font-black italic mb-2">
        Inventory Analytics
      </p>

      <h2 className="text-4xl font-black italic uppercase leading-none text-slate-800">
        Stock <br />
        Overview.
      </h2>
    </div>

    <div className="bg-red-50 border border-red-100 rounded-[26px] px-5 py-4 text-center min-w-[90px]">
      <p className="text-[9px] uppercase tracking-widest text-slate-400 font-black italic">
        Draft
      </p>

      <h3 className="text-3xl font-black italic text-red-600 mt-1">
        {draftList.length}
      </h3>
    </div>
  </div>

  {/* STATS */}
  <div className="grid grid-cols-3 gap-4 mb-6">

    <div className="bg-slate-50 rounded-[28px] p-5 border">
      <p className="text-[9px] uppercase tracking-widest text-slate-400 font-black italic">
        Total Bahan
      </p>

      <h3 className="text-3xl font-black italic mt-2 text-slate-800">
        {ingredients.length}
      </h3>
    </div>

    <div className="bg-slate-50 rounded-[28px] p-5 border">
      <p className="text-[9px] uppercase tracking-widest text-slate-400 font-black italic">
        Total Stock
      </p>

      <h3 className="text-3xl font-black italic mt-2 text-slate-800">
        {ingredients.reduce(
          (a, b) => a + Number(b.stock || 0),
          0
        )}
      </h3>
    </div>

    <div className="bg-red-50 rounded-[28px] p-5 border border-red-100">
      <p className="text-[9px] uppercase tracking-widest text-red-500 font-black italic">
        Low Stock
      </p>

      <h3 className="text-3xl font-black italic mt-2 text-red-600">
        {
          ingredients.filter(
            (i) => Number(i.stock) < 50
          ).length
        }
      </h3>
    </div>
  </div>

  {/* DRAFT SECTION */}
  <div className="bg-slate-50 rounded-[35px] border p-6">

    <div className="flex justify-between items-center mb-5">

      <div>
        <p className="text-[10px] text-red-600 uppercase tracking-[0.25em] font-black italic">
          Draft Belanja
        </p>

        <h4 className="text-xl font-black italic uppercase text-slate-800">
          Ready To Submit
        </h4>
      </div>

      <ShoppingCart
        size={22}
        className="text-red-600"
      />
    </div>

    {/* EMPTY */}
    {draftList.length === 0 ? (
      <div className="h-[180px] flex flex-col items-center justify-center text-center">

        <Package
          size={52}
          className="text-slate-200 mb-3"
        />

        <p className="font-black italic uppercase tracking-[0.2em] text-slate-300">
          Belum Ada List
        </p>

        <span className="text-sm text-slate-400">
          Tambahkan bahan untuk
          mulai belanja gudang
        </span>
      </div>
    ) : (
      <>
        {/* DRAFT ITEMS */}
        <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2">

          {draftList.map((item, idx) => (
            <div
              key={idx}
              className="
                bg-white
                border
                rounded-[24px]
                p-4
                flex
                justify-between
                items-center
              "
            >
              <div>
                <h4 className="font-black italic uppercase text-slate-800">
                  {item.name}
                </h4>

                <span className="text-[10px] uppercase text-slate-400">
                  bahan inventory
                </span>
              </div>

              <div className="flex items-center gap-4">

                <span className="font-black italic text-red-600">
                  {item.qty} {item.unit}
                </span>

                <button
                  onClick={() =>
                    setDraftList(
                      draftList.filter(
                        (_, i) => i !== idx
                      )
                    )
                  }
                  className="hover:scale-110 transition"
                >
                  <Trash2
                    size={18}
                    className="text-slate-400 hover:text-red-600"
                  />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* SUBMIT */}
        <button
          onClick={submitBelanjaan}
          className="
            mt-5
            w-full
            bg-red-600
            text-white
            py-4
            rounded-[28px]
            font-black
            italic
            uppercase
            shadow-xl
            shadow-red-200
            hover:scale-[1.02]
            transition
          "
        >
          Submit Ke Gudang
        </button>
      </>
    )}
  </div>
</div>
        </div>

        {/* HISTORY */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

          {Object.keys(groupedBatches).map(
            (date) => {

              const items =
                groupedBatches[
                  date
                ];

              return (
                <div
                  key={date}
                  className="bg-white border rounded-[38px] shadow-sm p-6 hover:shadow-xl transition"
                >

                  <div className="flex justify-between items-start mb-5">

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-red-600 font-black italic mb-2">
                        Tanggal Belanja
                      </p>

                      <h3 className="text-lg font-black italic uppercase text-slate-800">
                        {date}
                      </h3>
                    </div>

                    <div className="bg-red-50 border border-red-100 rounded-[22px] px-4 py-3 text-center">
                      <p className="text-[9px] text-slate-400 uppercase font-black italic">
                        Item
                      </p>

                      <h4 className="text-2xl font-black italic text-red-600">
                        {items.length}
                      </h4>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      setSelectedHistory({
                        date,
                        items
                      })
                    }
                    className="w-full bg-slate-900 text-white py-4 rounded-[24px] flex items-center justify-center gap-2 font-black italic uppercase"
                  >
                    <Eye size={18} />
                    Lihat Detail
                  </button>
                </div>
              );
            }
          )}
        </div>

        {/* MODAL */}
        {selectedHistory && (
          <div className="fixed inset-0 z-[400] bg-black/60 backdrop-blur-md flex items-center justify-center p-5">

            <div className="bg-white w-full max-w-[520px] rounded-[40px] overflow-hidden shadow-[0_25px_100px_rgba(0,0,0,0.25)]">

              <div className="bg-slate-900 p-7 text-white flex justify-between items-center">

                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-red-400 font-black italic">
                    Detail Belanja
                  </p>

                  <h2 className="text-2xl font-black italic uppercase">
                    {selectedHistory.date}
                  </h2>
                </div>

                <button
                  onClick={() =>
                    setSelectedHistory(
                      null
                    )
                  }
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 space-y-3 max-h-[450px] overflow-y-auto">

                {selectedHistory.items.map(
                  (item) => (
                    <div
                      key={item.id}
                      className="bg-slate-50 border rounded-[24px] p-5 flex justify-between items-center"
                    >
                      <div>
                        <h4 className="font-black italic uppercase text-slate-800">
                          {
                            item.ingredient_name
                          }
                        </h4>

                        <span className="text-xs text-slate-400 uppercase">
                          bahan inventory
                        </span>
                      </div>

                      <div className="text-right">
                        <h4 className="text-xl font-black italic text-red-600">
                          {
                            item.qty_incoming
                          }
                        </h4>

                        <span className="text-xs text-slate-400 uppercase">
                          {item.unit}
                        </span>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default StockDashboard;
