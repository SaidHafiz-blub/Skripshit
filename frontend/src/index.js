import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // Memanggil Tailwind
import App from './App'; // Memanggil Otak Aplikasi

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);