import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Users,
  FileSpreadsheet,
  Tags,
  Truck,
  LogOut,
  Building2,
  Home,
} from 'lucide-react';
import logoBasdika from '../assets/logo-banksampah.png';
import './AdminLayout.css';

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();

  // Pindah ke Beranda publik TANPA menghapus sesi login
  const handleKeBeranda = () => {
    navigate('/');
  };

  // Keluar akun (hapus sesi login) lalu arahkan ke Beranda
  const handleLogout = () => {
    localStorage.removeItem('basdika_admin');
    navigate('/');
  };

  return (
    <div className="admin-shell">
      {/* TOP HEADER */}
      <header className="admin-topbar">
        <div
          className="admin-topbar-brand"
          onClick={handleKeBeranda}
          style={{ cursor: 'pointer' }}
          title="Kembali ke Beranda BASDIKA"
        >
          <img
            src={logoBasdika}
            alt="Logo BASDIKA"
            className="admin-topbar-logo"
          />
          <div className="admin-topbar-title-group">
            <span className="admin-topbar-title">BASDIKA</span>
            <span className="admin-topbar-subtitle">
              Bank Sampah Digital Kebraon
            </span>
          </div>
        </div>

        <div className="admin-topbar-profile">
          <div className="admin-profile-text">
            <span className="admin-profile-name">Budi Santoso</span>
            <span className="admin-profile-role">Admin Desa 009</span>
          </div>
          <div className="admin-avatar-circle">BS</div>
        </div>
      </header>

      {/* BODY: SIDEBAR + MAIN CONTENT */}
      <div className="admin-body">
        <aside className="admin-sidebar">
          <nav className="admin-nav-list">
            <NavLink
              to="/dashboard-pengurus/buku-induk"
              className={({ isActive }) =>
                `admin-nav-btn ${isActive ? 'active' : ''}`
              }
            >
              <Users size={17} />
              <span>Buku Induk Nasabah</span>
            </NavLink>

            <NavLink
              to="/dashboard-pengurus"
              end
              className={({ isActive }) =>
                `admin-nav-btn ${isActive ? 'active' : ''}`
              }
            >
              <FileSpreadsheet size={17} />
              <span>Rekap Kas</span>
            </NavLink>

            <NavLink
              to="/dashboard-pengurus/katalog-harga"
              className={({ isActive }) =>
                `admin-nav-btn ${isActive ? 'active' : ''}`
              }
            >
              <Tags size={17} />
              <span>Katalog Harga</span>
            </NavLink>

            <NavLink
              to="/dashboard-pengurus/jadwal-penjemputan"
              className={({ isActive }) =>
                `admin-nav-btn ${isActive ? 'active' : ''}`
              }
            >
              <Truck size={17} />
              <span>Jadwal Penjemputan</span>
            </NavLink>
          </nav>

          <div className="admin-sidebar-footer">
            <div className="admin-sidebar-user">
              <div className="admin-avatar-circle small">BS</div>
              <span>Budi Santoso</span>
            </div>

            <button
              type="button"
              className="admin-btn-beranda"
              onClick={handleKeBeranda}
            >
              <Home size={16} />
              <span>Lihat Beranda</span>
            </button>

            <button
              type="button"
              className="admin-btn-keluar"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              <span>KELUAR</span>
            </button>
          </div>
        </aside>

        <main className="admin-main-area">{children}</main>
      </div>

      {/* FOOTER */}
      <footer className="admin-footer">
        <div className="admin-footer-container">
          <div className="admin-footer-top">
            <div className="admin-footer-info">
              <p className="admin-footer-heading">
                <Building2 size={14} /> INFORMASI SEKRETARIAT &amp; LAYANAN
              </p>
              <p className="admin-footer-address">
                Sekretariat Bank Sampah Desa Kebraon: Balai Desa RW 009, Desa
                Kebraon • Kontak: 0812-3456-7890
                <br />
                • Jam Layanan: Minggu 08.00 - 12.00 WIB
              </p>
            </div>
            <div className="admin-footer-status">
              <p className="admin-status-text">
                ● STATUS SISTEM: <strong>PRODUKSI AKTIF</strong>
              </p>
              <span className="admin-badge-eco">DESA RAMAH LINGKUNGAN</span>
            </div>
          </div>

          <div className="admin-footer-bottom">
            <p>
              © 2026 Bank Sampah Desa Kebraon. Bersama mewujudkan desa bersih
              dan lestari.
            </p>
            <div className="admin-footer-links">
              <a href="#panduan">Panduan Warga</a>
              <span>•</span>
              <a href="#privasi">Kebijakan Privasi</a>
              <span>•</span>
              <a href="#ketentuan">Ketentuan Layanan</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AdminLayout;