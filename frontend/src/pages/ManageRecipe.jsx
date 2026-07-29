import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import {
  Trash2,
  Layers,
  ChefHat,
  Package2
} from 'lucide-react';

const ManageRecipe = () => {
  const [menus, setMenus] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [recipesList, setRecipesList] = useState([]);

  const [selectedMenu, setSelectedMenu] = useState(null);

  const [newRecipe, setNewRecipe] = useState({
    ingredient_id: '',
    qty: ''
  });

  const [newMaster, setNewMaster] = useState({
    name: '',
    unit: ''
  });

  const fetchData = async () => {
    try {
      const resM = await axios.get(
        'http://localhost:5000/api/menu'
      );

      const resI = await axios.get(
        'http://localhost:5000/api/menu/ingredients'
      );

      const resR = await axios.get(
        'http://localhost:5000/api/menu/recipes-all'
      );

      setMenus(resM.data);
      setIngredients(resI.data);
      setRecipesList(resR.data);

      // AUTO PILIH MENU PERTAMA
      if (
        resM.data.length > 0 &&
        !selectedMenu
      ) {
        setSelectedMenu(
          resM.data[0].id
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddMaster = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        'http://localhost:5000/api/menu/ingredients',
        newMaster
      );

      setNewMaster({
        name: '',
        unit: ''
      });

      fetchData();

      alert(
        'Bahan berhasil ditambahkan!'
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddRecipe = async (e) => {
    e.preventDefault();

    if (!selectedMenu) {
      return alert(
        'Pilih menu target!'
      );
    }

    try {
      await axios.post(
        'http://localhost:5000/api/menu/recipe',
        {
          menu_id: selectedMenu,
          ingredient_id:
            newRecipe.ingredient_id,
          qty_needed:
            newRecipe.qty
        }
      );

      setNewRecipe({
        ingredient_id: '',
        qty: ''
      });

      fetchData();

      alert(
        'Komposisi berhasil ditambahkan!'
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRecipe = async (
    id
  ) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/menu/recipe/${id}`
      );

      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const selectedMenuData =
    menus.find(
      (m) =>
        m.id ==
        selectedMenu
    );

  const filteredRecipes =
    recipesList.filter(
      (r) =>
        r.menu_id ==
        selectedMenu
    );

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto pb-20">

        {/* HEADER */}
        <header className="mb-10">
          <h1 className="text-4xl md:text-6xl font-black italic uppercase tracking-tight text-slate-800">
            Recipe{' '}
            <span className="text-red-600">
              Master.
            </span>
          </h1>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* LEFT SIDE */}
          <div className="space-y-8">

            {/* 1. RECIPE */}
            <form
              onSubmit={
                handleAddRecipe
              }
              className="
              bg-white
              p-8
              rounded-[42px]
              shadow-xl
              border border-slate-100
              space-y-5
              "
            >
              <div className="flex items-center gap-3">
                <ChefHat
                  className="text-red-600"
                  size={22}
                />

                <h3 className="text-[10px] font-black uppercase tracking-widest italic text-red-600">
                  1. Atur Komposisi
                  Menu
                </h3>
              </div>

              <select
                className="
                w-full
                bg-slate-50
                border
                p-4
                rounded-2xl
                outline-none
                font-black
                text-xs
                italic
                uppercase
                "
                value={
                  selectedMenu || ''
                }
                onChange={(e) =>
                  setSelectedMenu(
                    e.target.value
                  )
                }
              >
                {menus.map((m) => (
                  <option
                    key={m.id}
                    value={m.id}
                  >
                    {m.name}
                  </option>
                ))}
              </select>

              <select
                className="
                w-full
                bg-slate-50
                border
                p-4
                rounded-2xl
                outline-none
                font-black
                text-xs
                italic
                uppercase
                "
                value={
                  newRecipe.ingredient_id
                }
                onChange={(e) =>
                  setNewRecipe({
                    ...newRecipe,
                    ingredient_id:
                      e.target.value
                  })
                }
                required
              >
                <option value="">
                  -- PILIH BAHAN --
                </option>

                {ingredients.map(
                  (i) => (
                    <option
                      key={i.id}
                      value={i.id}
                    >
                      {i.name}
                    </option>
                  )
                )}
              </select>

              <input
                type="number"
                placeholder="JUMLAH KEBUTUHAN"
                className="
                w-full
                bg-slate-50
                border
                p-4
                rounded-2xl
                outline-none
                font-black
                text-xs
                "
                value={
                  newRecipe.qty
                }
                onChange={(e) =>
                  setNewRecipe({
                    ...newRecipe,
                    qty:
                      e.target.value
                  })
                }
                required
              />

              <button
                className="
                w-full
                bg-red-600
                text-white
                font-black
                py-5
                rounded-[28px]
                shadow-lg
                shadow-red-200
                italic
                text-[11px]
                uppercase
                tracking-widest
                "
              >
                Sync Recipe Data
              </button>
            </form>

            {/* 2. MASTER DATA */}
            <form
              onSubmit={
                handleAddMaster
              }
              className="
              bg-white
              p-8
              rounded-[42px]
              shadow-xl
              border border-slate-100
              space-y-5
              "
            >
              <div className="flex items-center gap-3">
                <Package2
                  className="text-slate-700"
                  size={22}
                />

                <h3 className="text-[10px] font-black uppercase tracking-widest italic text-slate-600">
                  2. Master Bahan
                </h3>
              </div>

              <input
                type="text"
                placeholder="NAMA BAHAN"
                className="
                w-full
                bg-slate-50
                border
                p-4
                rounded-2xl
                outline-none
                text-xs
                font-bold
                uppercase
                "
                value={
                  newMaster.name
                }
                onChange={(e) =>
                  setNewMaster({
                    ...newMaster,
                    name:
                      e.target.value.toUpperCase()
                  })
                }
                required
              />

              <input
                type="text"
                placeholder="UNIT (GRAM/PCS)"
                className="
                w-full
                bg-slate-50
                border
                p-4
                rounded-2xl
                outline-none
                text-xs
                font-bold
                uppercase
                "
                value={
                  newMaster.unit
                }
                onChange={(e) =>
                  setNewMaster({
                    ...newMaster,
                    unit:
                      e.target.value.toUpperCase()
                  })
                }
                required
              />

              <button
                className="
                w-full
                bg-slate-900
                text-white
                font-black
                py-4
                rounded-[24px]
                text-[10px]
                uppercase
                tracking-widest
                "
              >
                Buat Master Data
              </button>
            </form>
          </div>

          {/* RIGHT PANEL */}
          <div className="lg:col-span-2">

            <div
              className="
              bg-white
              rounded-[50px]
              p-10
              border border-slate-100
              shadow-sm
              min-h-[550px]
              "
            >
              <div className="flex items-center gap-4 border-b pb-6 mb-8">
                <Layers
                  className="text-red-600"
                  size={28}
                />

                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-400 font-black italic">
                    Recipe Composition
                  </p>

                  <h2 className="text-3xl font-black italic uppercase text-slate-800">
                    {
                      selectedMenuData?.name
                    }
                  </h2>
                </div>
              </div>

              <div className="space-y-4">
                {filteredRecipes.length >
                0 ? (
                  filteredRecipes.map(
                    (r) => (
                      <div
                        key={r.id}
                        className="
                        flex
                        justify-between
                        items-center
                        bg-slate-50
                        rounded-[28px]
                        p-6
                        border
                        hover:border-red-200
                        transition
                        "
                      >
                        <div>
                          <p className="text-xs font-black uppercase italic text-slate-700">
                            {
                              r.ingredient_name
                            }
                          </p>

                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                            Kebutuhan
                          </p>
                        </div>

                        <div className="flex items-center gap-5">
                          <span className="font-black italic text-slate-900">
                            {
                              r.qty_needed
                            }{' '}
                            {r.unit}
                          </span>

                          <button
                            onClick={() =>
                              handleDeleteRecipe(
                                r.id
                              )
                            }
                            className="
                            w-12 h-12
                            rounded-full
                            bg-white
                            shadow-sm
                            flex items-center justify-center
                            text-slate-300
                            hover:text-red-600
                            transition
                            "
                          >
                            <Trash2
                              size={18}
                            />
                          </button>
                        </div>
                      </div>
                    )
                  )
                ) : (
                  <div className="py-32 text-center">
                    <p className="text-slate-300 font-black uppercase tracking-[0.5em] italic">
                      Resep Belum
                      Ditambahkan
                    </p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ManageRecipe;