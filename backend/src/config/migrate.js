const db = require('./db');

async function runMigration() {
  console.log("Memulai proses migrasi database...");

  try {
    // 1. Tambah tabel inventory_items
    await db.query(`
      CREATE TABLE IF NOT EXISTS inventory_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        quantity INT DEFAULT 0,
        unit VARCHAR(50) DEFAULT 'pcs'
      );
    `);
    console.log("✅ Tabel inventory_items berhasil dibuat/dicek.");

    // 2. Tambah tabel menu_ingredients
    await db.query(`
      CREATE TABLE IF NOT EXISTS menu_ingredients (
        id INT AUTO_INCREMENT PRIMARY KEY,
        menu_id INT NOT NULL,
        inventory_item_id INT NOT NULL,
        required_qty INT DEFAULT 1,
        FOREIGN KEY (menu_id) REFERENCES menus(id) ON DELETE CASCADE,
        FOREIGN KEY (inventory_item_id) REFERENCES inventory_items(id) ON DELETE CASCADE
      );
    `);
    console.log("✅ Tabel menu_ingredients berhasil dibuat/dicek.");

    // 3. Ubah tabel users jika perlu (menambahkan role jika belum ada)
    try {
      await db.query(`ALTER TABLE users ADD COLUMN role VARCHAR(50) DEFAULT 'cashier';`);
      console.log("✅ Kolom 'role' ditambahkan ke tabel users.");
      
      // Update akun yang sudah ada: 'admin' biasanya dijadikan 'owner' dalam app lama, biar aman kita set admin jadi owner
      await db.query(`UPDATE users SET role = 'owner' WHERE username = 'admin'`);
    } catch (err) {
      // Jika kolom sudah ada, akan error Duplicate Column Name
      if(err.code === 'ER_DUP_FIELDNAME') {
        console.log("⏩ Kolom 'role' sudah ada di tabel users.");
      } else {
        throw err;
      }
    }

    // 4. Ubah tipe data status pesanan di orders jadi VARCHAR(50) kalau sebelumnya ENUM terbatas
    try {
      await db.query(`ALTER TABLE orders MODIFY status VARCHAR(50) DEFAULT 'pending';`);
      console.log("✅ Kolom 'status' pada orders ditingkatkan menjadi VARCHAR(50).");
    } catch (err) {
      console.log("⚠️ Gagal mengubah kolom status:", err.message);
    }

    console.log("🎉 Migrasi database BERHASIL. Anda dapat melanjutkan server.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Eror saat migrasi:", error);
    process.exit(1);
  }
}

runMigration();
