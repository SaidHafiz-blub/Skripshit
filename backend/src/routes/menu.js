const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 1. MASTER MENU
router.get('/', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM menus');
  res.json(rows);
});

// 2. MASTER INGREDIENTS
router.get('/ingredients', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM ingredients ORDER BY name ASC');
  res.json(rows);
});

router.post('/ingredients', async (req, res) => {
  const { name, unit } = req.body;
  await db.query('INSERT INTO ingredients (name, stock, unit) VALUES (?, 0, ?)', [name, unit]);
  res.json({ success: true });
});

router.delete('/ingredients/:id', async (req, res) => {
  await db.query('DELETE FROM ingredients WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

// 3. FIFO BATCHES (GUDANG) - FIX 404
router.get('/ingredients/batches', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT sb.*, i.name as ingredient_name, i.unit 
      FROM stock_batches sb 
      JOIN ingredients i ON sb.ingredient_id = i.id 
      WHERE sb.qty_remaining > 0 ORDER BY sb.purchase_date ASC
    `);
    res.json(rows);
  } catch (err) { res.status(500).send(err); }
});

router.post('/ingredients/batch-bulk', async (req, res) => {
  const { purchase_date, items } = req.body;
  try {
    for (let item of items) {
      await db.query('INSERT INTO stock_batches (ingredient_id, qty_incoming, qty_remaining, purchase_date) VALUES (?, ?, ?, ?)', 
      [item.ingredient_id, item.qty, item.qty, purchase_date]);
      
      await db.query('UPDATE ingredients SET stock = (SELECT IFNULL(SUM(qty_remaining), 0) FROM stock_batches WHERE ingredient_id = ?) WHERE id = ?', 
      [item.ingredient_id, item.ingredient_id]);
    }
    res.json({ success: true });
  } catch (err) { res.status(500).send(err); }
});

// 4. RECIPE (RESAP) - FIX 404
router.get('/recipes-all', async (req, res) => {
  const [rows] = await db.query(`
    SELECT r.*, i.name as ingredient_name, i.unit 
    FROM recipe r 
    JOIN ingredients i ON r.ingredient_id = i.id
  `);
  res.json(rows);
});

router.post('/recipe', async (req, res) => {
  const { menu_id, ingredient_id, qty_needed } = req.body;
  await db.query('INSERT INTO recipe (menu_id, ingredient_id, qty_needed) VALUES (?, ?, ?)', [menu_id, ingredient_id, qty_needed]);
  res.json({ success: true });
});

router.delete('/recipe/:id', async (req, res) => {
  await db.query('DELETE FROM recipe WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

// 5. STOK PORSI UNTUK PELANGGAN
router.get('/with-availability', async (req, res) => {
  const [menus] = await db.query('SELECT * FROM menus');
  for (let menu of menus) {
    const [recipe] = await db.query('SELECT r.qty_needed, i.stock FROM recipe r JOIN ingredients i ON r.ingredient_id = i.id WHERE r.menu_id = ?', [menu.id]);
    let minPortions = 999; 
    if (recipe.length > 0) {
      for (let ing of recipe) {
        const possible = Math.floor(ing.stock / ing.qty_needed);
        if (possible < minPortions) minPortions = possible;
      }
    } else { minPortions = 0; }
    menu.calculated_stock = minPortions;
    menu.is_available = minPortions > 0 && menu.status === 'tersedia';
  }
  res.json(menus);
});

module.exports = router;