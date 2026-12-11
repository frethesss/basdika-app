import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Wallet,
  Banknote,
  Calendar,
  Clock,
  MapPin,
  Info,
  Building2,
  X,
  CheckSquare,
  XSquare,
  Zap,
  RefreshCw,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import { supabase } from '../supabaseClient';
import bannerHero from '../assets/banner.jpeg';
import botolPet from '../assets/botol-pet.png';
import botolKaca from '../assets/botol-kaca.png';
import kertasHvs from '../assets/kertas-hvs.png';
import kalengAluminium from '../assets/kaleng-aluminium.png';
import kardusCokelat from '../assets/kardus-cokelat.png';
import besiTua from '../assets/besi-tua.png';
import tutupHdpe from '../assets/tutup-hdpe.png';
import gelasPp from '../assets/gelas-pp.png';

import './Beranda.css';

const GAMBAR_DEFAULT_MAP = {
  'Botol Plastik PET Bersih': botolPet,
  'Botol Kaca Bening Utuh': botolKaca,
  'Kertas HVS Bekas / Koran': kertasHvs,
  'Kaleng Minuman Aluminium': kalengAluminium,
  'Kardus Box Cokelat Kering': kardusCokelat,
  'Besi Tua / Seng Campur': besiTua,
  'Plastik Tutup Botol HDPE': tutupHdpe,
  'Gelas Plastik PP Bening': gelasPp,
};

const KATEGORI_LIST = ['Semua', 'Plastik', 'Kertas', 'Logam', 'Kaca'];

const Beranda = () => {
  const { hash } = useLocation();
  const [kategoriAktif, setKategoriAktif] = useState('Semua');
  const [selectedItem, setSelectedItem] = useState(null);
  const [daftarSampah, setDaftarSampah] = useState([]);
  const [jadwalUtama, setJadwalUtama] = useState({
    hari_operasional: 'Minggu',
    frekuensi_text: '1x Sebulan',
    jam_mulai: '08.00',
    jam_selesai: '12.00 WIB',
    lokasi: 'Balai RW 009',
  });

  useEffect(() => {
    const fetchPublikData = async () => {
      const [resHarga, resJadwal] = await Promise.all([
        supabase
          .from('master_harga')
          .select('*')
          .eq('tampil_warga', true)
          .order('id', { ascending: true }),
        supabase
          .from('jadwal_operasional')
          .select('*')
          .eq('tampil_beranda', true)
          .order('created_at', { ascending: true })
          .limit(1),
      ]);

      if (!resHarga.error && resHarga.data) {
        const mapped = resHarga.data.map((row) => ({
          id: row.id,
          kategori: row.kategori,
          nama: row.nama,
          harga: 'Rp ' + Number(row.harga).toLocaleString('id-ID'),
          gambar: row.gambar || GAMBAR_DEFAULT_MAP[row.nama] || botolPet,
          syaratDiterima:
            Array.isArray(row.syarat_diterima) && row.syarat_diterima.length > 0
              ? row.syarat_diterima
              : [row.syarat],
          tidakDiterima:
            Array.isArray(row.tidak_diterima) && row.tidak_diterima.length > 0
              ? row.tidak_diterima
              : ['Sampah basah, kotor, atau tercampur limbah berbahaya.'],
        }));
        setDaftarSampah(mapped);
      }

      if (!resJadwal.error && resJadwal.data && resJadwal.data.length > 0) {
        setJadwalUtama(resJadwal.data[0]);
      }
    };

    fetchPublikData();
  }, []);

  useEffect(() => {
    if (hash) {
      const targetElement = document.querySelector(hash);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [hash]);

  const katalogTampil =
    kategoriAktif === 'Semua'
      ? daftarSampah
      : daftarSampah.filter((item) => item.kategori === kategoriAktif);

  const hariTampil = jadwalUtama.hari_operasional.replace(/^Hari\s+/i, '');
  const jamMulaiTampil = jadwalUtama.jam_mulai.replace(/\s*WIB/i, '');
  const lokasiTampil = jadwalUtama.lokasi.split('(')[0].trim();

  return (
    <div className="beranda-page">
      <Navbar />

      <main className="main-content" id="beranda">
        <section className="hero-section">
          <h1 className="hero-title">
            Ubah Sampah Jadi Berkah &amp; Tabungan Nyata
          </h1>
          <p className="hero-subtitle">
            Kelola limbah rumah tangga Anda secara mandiri bersama Bank Sampah
            Desa Kebraon. Bersihkan lingkungan desa sekaligus kumpulkan saldo
            tabungan untuk masa depan.
          </p>

          <div className="hero-buttons">
            <Link to="/cek-tabungan" className="btn-primary-green">
              <Wallet size={16} />
              <span>Cek Saldo Tabungan</span>
            </Link>
            <button
              type="button"
              className="btn-outline-katalog"
              onClick={() => {
                document
                  .getElementById('katalog')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <Banknote size={16} />
              <span>Lihat Katalog Harga</span>
            </button>
          </div>

          <div className="hero-banner-wrapper">
            <img
              src={bannerHero}
              alt="Sulap Sampah Jadi Amal & Tabungan"
              className="hero-banner-img"
            />
          </div>
        </section>

        <section className="jadwal-section" id="jadwal">
          <div className="jadwal-header">
            <div className="text-left">
              <span className="section-eyebrow">
                <Calendar size={13} /> JADWAL RUTIN LAYANAN
              </span>
              <h2 className="section-title">Jadwal Operasional Penimbangan</h2>
              <p className="section-desc">
                Kunjungi pos terdekat di lingkungan RW Anda sesuai jadwal
                berikut
              </p>
            </div>
            <span className="badge-status-buka">● STATUS : SEDANG BUKA</span>
          </div>

          <div className="jadwal-grid">
            <div className="jadwal-card">
              <div className="jadwal-card-top">
                <div className="icon-box-green">
                  <Calendar size={18} />
                </div>
                <span className="pill-tag">{jadwalUtama.frekuensi_text}</span>
              </div>
              <h3 className="jadwal-card-title">{hariTampil}</h3>
              <p className="jadwal-card-text">
                Rincian penimbangan sampah anorganik pilahan warga secara rutin
                setiap minggunya untuk wilayah zona utama.
              </p>
              <div className="jadwal-card-footer">
                <span>
                  FREKUENSI: {jadwalUtama.frekuensi_text.toUpperCase()}
                </span>
                <span className="text-green-bold">● BUKA RUTIN</span>
              </div>
            </div>

            <div className="jadwal-card">
              <div className="jadwal-card-top">
                <div className="icon-box-green">
                  <Clock size={18} />
                </div>
                <span className="pill-tag">Jam Kerja</span>
              </div>
              <h3 className="jadwal-card-title">
                {jamMulaiTampil} – {jadwalUtama.jam_selesai}
              </h3>
              <p className="jadwal-card-text">
                Seluruh pencatatan dan penginputan buku tabungan dilakukan
                langsung di tempat.
              </p>
              <div className="jadwal-card-footer">
                <span className="text-green-bold inline-icon-text">
                  <Zap size={12} /> REAL-TIME INPUT
                </span>
              </div>
            </div>

            <div className="jadwal-card">
              <div className="jadwal-card-top">
                <div className="icon-box-green">
                  <MapPin size={18} />
                </div>
                <span className="pill-tag">1 Titik Pos</span>
              </div>
              <h3 className="jadwal-card-title">{lokasiTampil}</h3>
            </div>
          </div>
        </section>

        <section className="katalog-section" id="katalog">
          <div className="katalog-header">
            <div className="text-left">
              <h2 className="section-title">Katalog Estimasi Harga Sampah</h2>
              <p className="section-desc">
                Daftar patokan harga beli per kilogram sampah terpilah kering
                dan bersih
              </p>
            </div>
            <span className="badge-update">
              <RefreshCw size={12} /> PEMBARUAN: <strong>MINGGU INI</strong>
            </span>
          </div>

          <div className="filter-tabs">
            {KATEGORI_LIST.map((kat) => (
              <button
                key={kat}
                type="button"
                className={`filter-btn ${kategoriAktif === kat ? 'active' : ''}`}
                onClick={() => setKategoriAktif(kat)}
              >
                {kat}
              </button>
            ))}
          </div>

          <div className="katalog-grid-wrapper">
            <div className="katalog-grid">
              {katalogTampil.map((item) => (
                <div key={item.id} className="produk-card">
                  <div className="produk-img-box">
                    <img src={item.gambar} alt={item.nama} />
                  </div>
                  <div className="produk-body">
                    <span className="produk-kategori-badge">
                      {item.kategori}
                    </span>
                    <h3 className="produk-nama">{item.nama}</h3>
                    <p className="produk-label-harga">Estimasi Harga:</p>
                    <p className="produk-harga">
                      {item.harga} <span>/ kg</span>
                    </p>
                    <button
                      type="button"
                      className="btn-detail-syarat"
                      onClick={() => setSelectedItem(item)}
                    >
                      <Info size={14} />
                      <span>Detail Persyaratan</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="system-note-bar">
          <div className="system-note-left">
            <span className="note-icon">
              <Info size={16} />
            </span>
            <span>
              <strong>[ CATATAN SISTEM ]</strong> Harga dapat berubah
              sewaktu-waktu sesuai fluktuasi pasar daur ulang pengepul resmi.
            </span>
          </div>
          <span className="system-code">KODE VERIFIKASI: VER-2026-BS-</span>
        </div>
      </main>

      {selectedItem && (
        <div className="modal-overlay" onClick={() => setSelectedItem(null)}>
          <div
            className="modal-syarat-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-syarat-top">
              <span className="produk-kategori-badge">
                {selectedItem.kategori}
              </span>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedItem(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-syarat-img">
              <img src={selectedItem.gambar} alt={selectedItem.nama} />
            </div>

            <h3 className="modal-syarat-title">{selectedItem.nama}</h3>

            <div className="modal-syarat-content">
              <p className="syarat-heading diterima">
                <CheckSquare size={14} /> Syarat Diterima:
              </p>
              <ol className="syarat-list">
                {selectedItem.syaratDiterima.map((poin, idx) => (
                  <li key={idx}>{poin}</li>
                ))}
              </ol>

              <p className="syarat-heading ditolak">
                <XSquare size={14} /> Tidak Diterima:
              </p>
              <ol className="syarat-list">
                {selectedItem.tidakDiterima.map((poin, idx) => (
                  <li key={idx}>{poin}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        <div className="footer-container">
          <div className="footer-top">
            <div className="footer-info text-left">
              <p className="footer-heading">
                <Building2 size={15} /> INFORMASI SEKRETARIAT &amp; LAYANAN
              </p>
              <p className="footer-address">
                Sekretariat Bank Sampah Desa Kebraon: Balai Desa RW 009, Desa
                Kebraon • Kontak: 0812-3456-7890
                <br />
                • Jam Layanan: Minggu 08.00 - 12.00 WIB
              </p>
            </div>
            <div className="footer-status">
              <p className="status-text">
                ● STATUS SISTEM: <strong>PRODUKSI AKTIF</strong>
              </p>
              <span className="badge-eco">DESA RAMAH LINGKUNGAN</span>
            </div>
          </div>

          <div className="footer-bottom">
            <p>
              © 2026 Bank Sampah Desa Kebraon. Bersama mewujudkan desa bersih
              dan lestari.
            </p>
            <div className="footer-links">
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

export default Beranda;