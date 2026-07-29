const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ==========================================
// 1. PROSES CHECKOUT (LOGIKA FIFO REAL & ANTI-MINUS)
// ==========================================
router.post('/checkout', async (req, res) => {
  const { customer_name, customer_phone, table_number, total_price, items } = req.body;
  const connection = await db.getConnection(); 
  
  try {
    await connection.beginTransaction();

    // A. Hitung total kebutuhan per Menu (Agregasi keranjang)
    const itemCounts = {};
    items.forEach(item => {
      itemCounts[item.id] = (itemCounts[item.id] || 0) + 1;
    });

    // B. Buat Order Utama
    const [result] = await connection.query(
      'INSERT INTO orders (customer_name, customer_phone, table_number, total_price, status) VALUES (?, ?, ?, ?, "pending")',
      [customer_name, customer_phone, table_number, total_price]
    );
    const orderId = result.insertId;

    // C. Proses FIFO untuk setiap menu yang dipesan
    for (const menuId in itemCounts) {
      const qtyOrdered = itemCounts[menuId];
      
      // Catat ke rincian pesanan
      await connection.query('INSERT INTO order_details (order_id, menu_id, qty) VALUES (?, ?, ?)', [orderId, menuId, qtyOrdered]);

      // Ambil Resep Menu ini
      const [recipes] = await connection.query('SELECT ingredient_id, qty_needed FROM recipe WHERE menu_id = ?', [menuId]);

      for (let r of recipes) {
        let neededTotal = r.qty_needed * qtyOrdered;

        // LOGIKA FIFO: Ambil batch belanjaan paling LAMA (purchase_date ASC)
        const [batches] = await connection.query(
          'SELECT * FROM stock_batches WHERE ingredient_id = ? AND qty_remaining > 0 ORDER BY purchase_date ASC, id ASC',
          [r.ingredient_id]
        );

        for (let batch of batches) {
          if (neededTotal <= 0) break;

          if (batch.qty_remaining >= neededTotal) {
            // Batch ini cukup
            await connection.query('UPDATE stock_batches SET qty_remaining = qty_remaining - ? WHERE id = ?', [neededTotal, batch.id]);
            neededTotal = 0;
          } else {
            // Batch ini kurang, habiskan sisa batch ini, lalu lanjut ke batch berikutnya
            neededTotal -= batch.qty_remaining;
            await connection.query('UPDATE stock_batches SET qty_remaining = 0 WHERE id = ?', [batch.id]);
          }
        }
        
        // Update Total Stok Master di tabel 'ingredients' agar sinkron untuk tampilan UI
        await connection.query('UPDATE ingredients SET stock = (SELECT IFNULL(SUM(qty_remaining), 0) FROM stock_batches WHERE ingredient_id = ?) WHERE id = ?', [r.ingredient_id, r.ingredient_id]);
      }
    }

    await connection.commit();
    res.json({ success: true, orderId: orderId });

  } catch (err) {
    await connection.rollback();
    console.error("FIFO Error:", err);
    res.status(500).json({ message: "Gagal memproses transaksi FIFO gudang." });
  } finally {
    connection.release();
  }
});

// ==========================================
// 2. LIVE TRACKING (STATUS CHECK)
// ==========================================
router.get('/status-check/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, status, table_number FROM orders WHERE id = ?', [req.params.id]);
    if (rows.length > 0) res.json(rows[0]);
    else res.status(404).json({ message: "Not found" });
  } catch (err) { res.status(500).send(err); }
});

// ==========================================
// 3. DASHBOARD KASIR & CHEF (GET ALL)
// ==========================================
router.get('/all', async (req, res) => {
  const { start, end } = req.query;
  let query = "SELECT * FROM orders";
  let params = [];
  if (start && end) {
    query += " WHERE created_at BETWEEN ? AND ?";
    params = [`${start} 00:00:00`, `${end} 23:59:59`];
  }
  query += " ORDER BY id DESC";
  try {
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) { res.status(500).send(err); }
});

// ==========================================
// 4. DETAIL ITEM PESANAN (MODAL)
// ==========================================
router.get('/details/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT od.qty, m.name, m.price 
      FROM order_details od 
      JOIN menus m ON od.menu_id = m.id 
      WHERE od.order_id = ?
    `, [req.params.id]);
    res.json(rows);
  } catch (err) { res.status(500).send(err); }
});

// ==========================================
// 5. UPDATE STATUS (ADMIN / KASIR / CHEF)
// ==========================================
router.put('/status/:id', async (req, res) => {
  try {
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).send(err); }
});

// ==========================================
// 6. LAPORAN OWNER (FINANCIAL & BEST SELLER)
// ==========================================
router.get('/report', async (req, res) => {
  const { start, end } = req.query;
  let dateFilter = (start && end) ? ` AND created_at BETWEEN '${start} 00:00:00' AND '${end} 23:59:59'` : "";
  try {
    const [rev] = await db.query(`SELECT SUM(total_price) as total FROM orders WHERE status = "done" ${dateFilter}`);
    const [all] = await db.query(`SELECT COUNT(*) as count FROM orders WHERE 1=1 ${dateFilter}`);
    const [pnd] = await db.query(`SELECT COUNT(*) as count FROM orders WHERE status = "pending" ${dateFilter}`);
    const [best] = await db.query(`
      SELECT m.name, m.image, SUM(od.qty) as total_sold 
      FROM order_details od JOIN menus m ON od.menu_id = m.id 
      JOIN orders o ON od.order_id = o.id 
      WHERE o.status = "done" ${dateFilter} 
      GROUP BY m.id ORDER BY total_sold DESC LIMIT 3
    `);
    res.json({ revenue: rev[0].total || 0, totalOrders: all[0].count, pending: pnd[0].count, bestSellers: best });
  } catch (err) { res.status(500).send(err); }
});

// ==========================================
// 7. EXPORT EXCEL (DETAILED REPORT)
// ==========================================
router.get('/export-detailed', async (req, res) => {
  const { start, end } = req.query;
  let dateFilter = (start && end) ? ` AND o.created_at BETWEEN '${start} 00:00:00' AND '${end} 23:59:59'` : "";
  try {
    const [rows] = await db.query(`
      SELECT o.id AS 'ID_Pesanan', DATE_FORMAT(o.created_at, '%d/%m/%Y %H:%i') AS 'Waktu',
      o.customer_name AS 'Nama_Pelanggan', o.table_number AS 'Meja',
      GROUP_CONCAT(CONCAT(items_sum.total_qty, 'x ', items_sum.name) SEPARATOR ', ') AS 'Rincian_Menu',
      o.total_price AS 'Total_Pendapatan'
      FROM orders o
      JOIN (SELECT order_id, menu_id, m.name, SUM(qty) as total_qty FROM order_details od JOIN menus m ON od.menu_id = m.id GROUP BY order_id, menu_id) AS items_sum ON o.id = items_sum.order_id
      WHERE o.status = 'done' ${dateFilter} GROUP BY o.id ORDER BY o.id DESC
    `);
    res.json(rows);
  } catch (err) { res.status(500).send(err); }
});

// ==========================================
// 8. SISTEM PANGGIL PELAYAN (CALL SYSTEM)
// ==========================================
router.post('/call-waiter', async (req, res) => {
  try {
    await db.query('INSERT INTO calls (table_number) VALUES (?)', [req.body.table_number]);
    res.json({ success: true });
  } catch (err) { res.status(500).send(err); }
});

router.get('/active-calls', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM calls WHERE status = "pending" ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) { res.status(500).send(err); }
});

router.put('/resolve-call/:id', async (req, res) => {
  try {
    await db.query('UPDATE calls SET status = "read" WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).send(err); }
});

module.exports = router;