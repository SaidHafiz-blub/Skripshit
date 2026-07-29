import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import MenuPage from './pages/MenuPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import ManageMenu from './pages/ManageMenu';
import OrderRecap from './pages/OrderRecap';
import OwnerDashboard from './pages/OwnerDashboard';
import ChefDashboard from './pages/ChefDashboard'; 
import StockDashboard from './pages/StockDashboard';
import ManageRecipe from './pages/ManageRecipe'; // Import halaman baru untuk resep

const ProtectedRoute = ({ children, allowedRoles }) => {
  const userData = localStorage.getItem('user');
  if (!userData) return <Navigate to="/login" />;
  
  const user = JSON.parse(userData);
  
  // Jika role user tidak ada dalam daftar yang diizinkan untuk halaman ini
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    alert("Akses Ditolak! Anda tidak memiliki wewenang membuka halaman ini.");
    
    // Redirect otomatis ke dashboard masing-masing jika memaksa masuk ke rute lain
    if (user.role === 'owner') return <Navigate to="/owner/report" />;
    if (user.role === 'chef') return <Navigate to="/admin/chef" />;
    if (user.role === 'stock_manager') return <Navigate to="/admin/stock" />;
    return <Navigate to="/admin/dashboard" />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* --- RUTE PUBLIK (Pelanggan) --- */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* --- RUTE KASIR & ADMIN --- */}
        {/* Kasir & Admin bisa mengelola pesanan harian */}
        <Route 
          path="/admin/dashboard" 
          element={<ProtectedRoute allowedRoles={['cashier', 'admin']}><AdminDashboard /></ProtectedRoute>} 
        />
        
        {/* Admin memiliki akses penuh untuk edit harga dan menu makanan */}
        <Route 
          path="/admin/menu" 
          element={<ProtectedRoute allowedRoles={['admin', 'cashier']}><ManageMenu /></ProtectedRoute>} 
        />
        
        {/* History transaksi bisa dilihat Kasir, Admin, dan Owner */}
        <Route 
          path="/admin/rekap" 
          element={<ProtectedRoute allowedRoles={['cashier', 'admin', 'owner']}><OrderRecap /></ProtectedRoute>} 
        />

        {/* --- RUTE CHEF (DAPUR) --- */}
        {/* Hanya Chef dan Admin yang bisa melihat antrean masak */}
        <Route 
          path="/admin/chef" 
          element={<ProtectedRoute allowedRoles={['chef', 'admin']}><ChefDashboard /></ProtectedRoute>} 
        />

        {/* --- RUTE STOCK MANAGER (LOGISTIK & RESEP) --- */}
        {/* Stock Manager mengelola stok bahan mentah di gudang */}
        <Route 
          path="/admin/stock" 
          element={<ProtectedRoute allowedRoles={['stock_manager', 'admin']}><StockDashboard /></ProtectedRoute>} 
        />
        
        {/* Menu baru untuk mengatur resep (Misal: 1 Mie Aceh butuh 200g Mie) */}
        <Route 
          path="/admin/recipe" 
          element={<ProtectedRoute allowedRoles={['stock_manager', 'admin']}><ManageRecipe /></ProtectedRoute>} 
        />

        {/* --- RUTE OWNER --- */}
        {/* Khusus untuk melihat laporan keuangan dan analitik cuan */}
        <Route 
          path="/owner/report" 
          element={<ProtectedRoute allowedRoles={['owner', 'admin']}><OwnerDashboard /></ProtectedRoute>} 
        />

        {/* Catch-all: Jika link tidak ada, lempar ke Landing Page */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;