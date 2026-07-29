const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const menuRoutes = require('./routes/menu');
const orderRoutes = require('./routes/order');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// DAFTARKAN ROUTE
app.use('/api/menu', menuRoutes);
app.use('/api/order', orderRoutes);

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [user] = await db.query('SELECT * FROM users WHERE username = ? AND password = ?', [username, password]);
    if (user.length > 0) res.json({ success: true, user: user[0] });
    else res.status(401).json({ success: false, message: "Login Gagal" });
  } catch (error) { res.status(500).json(error); }
});

app.listen(5000, () => console.log('Server berjalan di port 5000'));