import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  UserPlus,
  Plus,
  ArrowUp,
  Pencil,
  Trash2,
  Download,
  ChevronRight,
  X,
  CheckCircle2,
  AlertCircle,
  Wallet,
  Scale,
  Users,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { supabase } from '../supabaseClient';
import './BukuIndukNasabah.css';

const DAFTAR_RT = ['RT 001', 'RT 002', 'RT 003', 'RT 004', 'RT 005', 'RT 006'];
const ITEMS_PER_PAGE = 5;

const formatRupiah = (angka) => {
  return 'Rp ' + Number(angka || 0).toLocaleString('id-ID');
};

const formatTanggalIndo = () => {
  return new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const BukuIndukNasabah = () => {
  const [daftarNasabah, setDaftarNasabah] = useState([]);
  const [katalogSetoran, setKatalogSetoran] = useState([]);
  const [kataKunci, setKataKunci] = useState('');
  const [filterRt, setFilterRt] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [halamanAktif, setHalamanAktif] = useState(1);

  const [isModalTambahOpen, setIsModalTambahOpen] = useState(false);
  const [tambahNik, setTambahNik] = useState('');
  const [tambahNama, setTambahNama] = useState('');
  const [tambahGender, setTambahGender] = useState('');
  const [tambahRt, setTambahRt] = useState('');
  const [tambahRw] = useState('RW 009');
  const [tambahSaldoAwal, setTambahSaldoAwal] = useState('0');
  const [tambahStatus, setTambahStatus] = useState('Aktif');

  const [nasabahSetor, setNasabahSetor] = useState(null);
  const [setorJenisId, setSetorJenisId] = useState('');
  const [setorBerat, setSetorBerat] = useState('');
  const [setorCatatan, setSetorCatatan] = useState('');

  const [nasabahTarik, setNasabahTarik] = useState(null);
  const [tarikNominal, setTarikNominal] = useState('');
  const [tarikKeterangan, setTarikKeterangan] = useState('');

  const [nasabahEdit, setNasabahEdit] = useState(null);
  const [editNik, setEditNik] = useState('');
  const [editNama, setEditNama] = useState('');
  const [editRt, setEditRt] = useState('');
  const [editHp, setEditHp] = useState('');
  const [nasabahHapus, setNasabahHapus] = useState(null);

  const [isModalPdfOpen, setIsModalPdfOpen] = useState(false);
  const [alertBox, setAlertBox] = useState(null);

  const fetchData = async () => {
    const [resNasabah, resKatalog] = await Promise.all([
      supabase
        .from('users_nasabah')
        .select('*')
        .order('id', { ascending: true }),
      supabase
        .from('master_harga')
        .select('id, nama, harga, kategori')
        .order('id', { ascending: true }),
    ]);

    if (!resNasabah.error && resNasabah.data) {
      setDaftarNasabah(
        resNasabah.data.map((n) => ({
          id: n.id,
          noKartu: n.no_kartu,
          nik: n.nik,
          nama: n.nama,
          rt: n.rt,
          rw: n.rw,
          hp: n.hp,
          saldo: Number(n.saldo) || 0,
          status: n.status,
        }))
      );
    }

    if (!resKatalog.error && resKatalog.data) {
      setKatalogSetoran(resKatalog.data);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const tampilkanAlert = (tipe, judul, pesan) => {
    setAlertBox({ tipe, judul, pesan });
    setTimeout(() => {
      setAlertBox(null);
    }, 4000);
  };

  const nextNoKartu = useMemo(() => {
    const nomorAkhir = 4490 + daftarNasabah.length + 1;
    return `BS-0821-${nomorAkhir}`;
  }, [daftarNasabah.length]);

  const jumlahSemua = daftarNasabah.length;
  const jumlahAktif = daftarNasabah.filter((n) => n.status === 'Aktif').length;
  const jumlahNonAktif = daftarNasabah.filter(
    (n) => n.status === 'Non-Aktif'
  ).length;
  const totalSaldoSemua = daftarNasabah.reduce((acc, n) => acc + n.saldo, 0);

  const dataTerfilter = useMemo(() => {
    return daftarNasabah.filter((item) => {
      const q = kataKunci.trim().toLowerCase();
      const cocokCari =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        item.nik.includes(q) ||
        item.noKartu.toLowerCase().includes(q);
      const cocokRt = filterRt === 'Semua' || item.rt === filterRt;
      const cocokStatus =
        filterStatus === 'Semua' || item.status === filterStatus;
      return cocokCari && cocokRt && cocokStatus;
    });
  }, [daftarNasabah, kataKunci, filterRt, filterStatus]);

  const totalHalaman = Math.max(
    1,
    Math.ceil(dataTerfilter.length / ITEMS_PER_PAGE)
  );
  const indexMulai = (halamanAktif - 1) * ITEMS_PER_PAGE;
  const dataTampil = dataTerfilter.slice(
    indexMulai,
    indexMulai + ITEMS_PER_PAGE
  );
  const jumlahBarisKosong = Math.max(0, ITEMS_PER_PAGE - dataTampil.length);

  // --- TAMBAH WARGA BARU ---
const handleBukaTambah = () => {
    setTambahNik('');
    setTambahNama('');
    setTambahGender(''); // <-- TAMBAH BARIS INI
    setTambahRt('');
    setTambahSaldoAwal('');
    setTambahStatus('Aktif');
    setIsModalTambahOpen(true);
  };

  const handleSimpanTambah = async (e) => {
    e.preventDefault();
    if (
      tambahNik.trim().length < 16 ||
      !tambahNama.trim() ||
      !tambahGender ||
      !tambahRt
    ) {
      tampilkanAlert(
        'error',
        'Gagal Menyimpan Data Warga',
        'Pastikan NIK (16 digit), Nama Lengkap, Jenis Kelamin, dan Wilayah RT sudah terisi.'
      );
      return;
    }

    const saldoAwalAngka =
      Number(String(tambahSaldoAwal).replace(/\D/g, '')) || 0;

    // Otomatis tambahkan Bpk. atau Ibu jika admin belum mengetiknya manual
    const namaBersih = tambahNama.trim();
    const sudahAdaSapaan = /^(bpk\.?|bapak|ibu)\s+/i.test(namaBersih);
    const sapaan = tambahGender === 'L' ? 'Bpk.' : 'Ibu';
    const namaFinal = sudahAdaSapaan ? namaBersih : `${sapaan} ${namaBersih}`;

    const { error } = await supabase.from('users_nasabah').insert([
      {
        no_kartu: nextNoKartu,
        nik: tambahNik.trim(),
        nama: namaFinal,
        rt: tambahRt,
        rw: tambahRw,
        hp: '0812-3456-7890',
        saldo: saldoAwalAngka,
        status: tambahStatus,
        tanggal_registrasi: formatTanggalIndo(),
      },
    ]);

    if (error) {
      tampilkanAlert(
        'error',
        'Gagal Menyimpan Data Warga',
        error.message || 'NIK atau No. Kartu sudah terdaftar.'
      );
      return;
    }

    await fetchData();
    setIsModalTambahOpen(false);
    tampilkanAlert(
      'success',
      'Data Warga Berhasil Ditambahkan',
      `Nasabah Baru ${namaFinal} (${nextNoKartu}) telah tersimpan ke Buku Induk.`
    );
  };

  // --- SETOR SAMPAH (+ SETOR) ---
  const handleBukaSetor = (nasabah) => {
    setNasabahSetor(nasabah);
    setSetorJenisId('');
    setSetorBerat('');
    setSetorCatatan('');
  };

  const jenisDipilih = katalogSetoran.find(
    (k) => String(k.id) === String(setorJenisId)
  );
  const beratAngka = parseFloat(String(setorBerat).replace(',', '.')) || 0;
  const totalSetoranRupiah = jenisDipilih
    ? Math.round(jenisDipilih.harga * beratAngka)
    : 0;

  const handleSimpanSetor = async (e) => {
    e.preventDefault();
    if (!jenisDipilih || beratAngka <= 0) {
      tampilkanAlert(
        'error',
        'Setoran Gagal Disimpan',
        `Data setoran untuk ${nasabahSetor.noKartu} belum lengkap. Pastikan jenis dan berat sampah sudah diisi.`
      );
      return;
    }

    const saldoBaru = nasabahSetor.saldo + totalSetoranRupiah;
    const tanggalSekarang = formatTanggalIndo();

    const { error: errUpdate } = await supabase
      .from('users_nasabah')
      .update({ saldo: saldoBaru, status: 'Aktif' })
      .eq('id', nasabahSetor.id);

    if (!errUpdate) {
      await supabase.from('transaksi_nasabah').insert([
        {
          nasabah_id: nasabahSetor.id,
          no_kartu: nasabahSetor.noKartu,
          tanggal: tanggalSekarang,
          judul: `Setoran Sampah (${jenisDipilih.nama})`,
          lokasi: 'Pos Timbang: Balai RW 009',
          petugas: 'Petugas: Pengurus RW 009',
          kategori: 'Setoran Sampah',
          jenis_sampah: jenisDipilih.kategori,
          berat_kg: beratAngka,
          nominal: totalSetoranRupiah,
          is_penarikan: false,
          status: 'Selesai / Terverifikasi',
          catatan: setorCatatan.trim(),
        },
      ]);

      await fetchData();
      const kartu = nasabahSetor.noKartu;
      setNasabahSetor(null);
      tampilkanAlert(
        'success',
        'Setoran berhasil tersimpan',
        `Transaksi setoran ${kartu} berhasil dicatat ke Buku Tabungan.`
      );
    }
  };

  // --- PENARIKAN SALDO (↑ TARIK) ---
  const handleBukaTarik = (nasabah) => {
    setNasabahTarik(nasabah);
    setTarikNominal('');
    setTarikKeterangan('');
  };

  const nominalTarikAngka =
    Number(String(tarikNominal).replace(/\D/g, '')) || 0;
  const sisaSaldoTarik = nasabahTarik
    ? Math.max(0, nasabahTarik.saldo - nominalTarikAngka)
    : 0;

  const handleSimpanTarik = async (e) => {
    e.preventDefault();
    if (nominalTarikAngka <= 0 || !tarikKeterangan.trim()) {
      tampilkanAlert(
        'error',
        'Penarikan saldo gagal',
        'Kolom yang tersedia belum diisi, lengkapi data terlebih dahulu.'
      );
      return;
    }

    if (nominalTarikAngka > nasabahTarik.saldo) {
      tampilkanAlert(
        'error',
        'Penarikan saldo gagal',
        `Nominal penarikan untuk ${nasabahTarik.noKartu} melebihi sisa saldo yang tersedia.`
      );
      return;
    }

    const saldoBaru = nasabahTarik.saldo - nominalTarikAngka;
    const tanggalSekarang = formatTanggalIndo();
    const jamSekarang =
      new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }) + ' WIB';

    const { error: errUpdate } = await supabase
      .from('users_nasabah')
      .update({ saldo: saldoBaru })
      .eq('id', nasabahTarik.id);

    if (!errUpdate) {
      await Promise.all([
        supabase.from('transaksi_nasabah').insert([
          {
            nasabah_id: nasabahTarik.id,
            no_kartu: nasabahTarik.noKartu,
            tanggal: tanggalSekarang,
            judul: 'Penarikan Tunai Saldo',
            lokasi: 'Sekretariat Pusat Bank Sampah',
            petugas: 'Petugas: Pengurus RW 009',
            kategori: 'Penarikan Saldo',
            berat_kg: 0,
            nominal: nominalTarikAngka,
            is_penarikan: true,
            status: 'Selesai / Cair',
            catatan: tarikKeterangan.trim(),
          },
        ]),
        supabase.from('mutasi_kas').insert([
          {
            tanggal: tanggalSekarang,
            jam: jamSekarang,
            no_bukti: `WD-${nasabahTarik.noKartu}-${Date.now()
              .toString()
              .slice(-4)}`,
            uraian: `Pencairan Saldo Tabungan Nasabah (${nasabahTarik.nama} - ${nasabahTarik.rt})`,
            sub_uraian: `No. Kartu: ${nasabahTarik.noKartu}`,
            tipe: 'Pengeluaran',
            jumlah: nominalTarikAngka,
            status: 'Terverifikasi',
          },
        ]),
      ]);

      await fetchData();
      const kartu = nasabahTarik.noKartu;
      setNasabahTarik(null);
      tampilkanAlert(
        'success',
        'Penarikan saldo berhasil',
        `Penarikan dana untuk nasabah ${kartu} telah dicatat dan sisa saldo diperbarui.`
      );
    }
  };

  // --- EDIT DATA WARGA ---
  const handleBukaEdit = (nasabah) => {
    setNasabahEdit(nasabah);
    setEditNik(nasabah.nik);
    setEditNama(nasabah.nama);
    setEditRt(nasabah.rt);
    setEditHp(nasabah.hp || '0812-3456-7890');
  };

  const handleSimpanEdit = async (e) => {
    e.preventDefault();
    if (!editNama.trim() || editNik.trim().length < 16) {
      tampilkanAlert(
        'error',
        'Gagal memperbarui data warga',
        `Pastikan Nama Lengkap dan NIK (16 digit) nasabah ${nasabahEdit.noKartu} sudah terisi dengan benar.`
      );
      return;
    }

    const { error } = await supabase
      .from('users_nasabah')
      .update({
        nik: editNik.trim(),
        nama: editNama.trim(),
        rt: editRt || nasabahEdit.rt,
        hp: editHp.trim(),
      })
      .eq('id', nasabahEdit.id);

    if (!error) {
      await fetchData();
      const kartu = nasabahEdit.noKartu;
      setNasabahEdit(null);
      tampilkanAlert(
        'success',
        'Data warga berhasil diperbarui',
        `Perubahan profil dan domisili nasabah (${kartu}) telah disimpan ke Buku Induk.`
      );
    }
  };

  // --- HAPUS DATA WARGA ---
  const handleKonfirmasiHapus = async () => {
    if (!nasabahHapus) return;

    const { error } = await supabase
      .from('users_nasabah')
      .delete()
      .eq('id', nasabahHapus.id);

    if (!error) {
      const namaDihapus = nasabahHapus.nama;
      const kartuDihapus = nasabahHapus.noKartu;
      setNasabahHapus(null);
      await fetchData();
      tampilkanAlert(
        'success',
        'Data warga berhasil dihapus',
        `Data nasabah ${namaDihapus} (${kartuDihapus}) telah dihapus permanen dari Buku Induk.`
      );
    } else {
      tampilkanAlert(
        'error',
        'Gagal menghapus data warga',
        error.message || 'Terjadi kesalahan saat menghapus data.'
      );
    }
  };

  const handleSimpanPdf = () => {
    setIsModalPdfOpen(false);
    tampilkanAlert(
      'success',
      'Buku tabungan berhasil diunduh',
      'Dokumen rekap tabungan nasabah Desa Kebraon berhasil disimpan dalam format PDF.'
    );
  };

  return (
    <AdminLayout>
      <div className="buku-induk-page">
        <section className="bi-hero-card">
          <div>
            <span className="bi-pill-badge">DATA INDUK WARGA</span>
            <h1 className="bi-main-title">BUKU INDUK NASABAH WARGA</h1>
            <p className="bi-main-desc">
              Daftar data registrasi warga, nomor kartu anggota nasabah, saldo
              aktif, dan rekapitulasi rekening tabungan sampah desa
            </p>
          </div>
          <div className="bi-sync-badge">
            <CheckCircle2 size={14} />
            <span>Sinkronisasi Otomatis</span>
          </div>
        </section>

        <section className="bi-summary-grid">
          <div className="bi-stat-card">
            <div className="bi-stat-top">
              <span className="bi-stat-label">TOTAL NASABAH TERDAFTAR</span>
              <Users size={16} className="bi-stat-icon" />
            </div>
            <div className="bi-stat-main">
              <strong>{jumlahSemua}</strong>
              <span>Warga</span>
            </div>
            <div className="bi-stat-divider" />
            <div className="bi-stat-foot">
              <span>Data dari RT 001-006</span>
              <span className="bi-mini-pill green">100% Terdata</span>
            </div>
          </div>

          <div className="bi-stat-card">
            <div className="bi-stat-top">
              <span className="bi-stat-label">TOTAL SALDO TERKUMPUL WARGA</span>
              <Wallet size={16} className="bi-stat-icon" />
            </div>
            <div className="bi-stat-main">
              <strong>{formatRupiah(totalSaldoSemua)}</strong>
            </div>
            <div className="bi-stat-divider" />
            <div className="bi-stat-foot">
              <span>Kas Cadangan</span>
              <span className="bi-mini-pill green">100% Terdata</span>
            </div>
          </div>

          <div className="bi-stat-card">
            <div className="bi-stat-top">
              <span className="bi-stat-label">RATA-RATA SETORAN SAMPAH</span>
              <Scale size={16} className="bi-stat-icon" />
            </div>
            <div className="bi-stat-main">
              <strong>15.8</strong>
              <span>Kg/Nasabah</span>
            </div>
            <div className="bi-stat-divider" />
            <div className="bi-stat-foot">
              <span>Interval 2026</span>
              <span className="bi-mini-pill green">+2.4% MoM</span>
            </div>
          </div>
        </section>

        <section className="bi-toolbar-card">
          <div className="bi-search-wrap">
            <Search size={16} className="bi-search-icon" />
            <input
              type="text"
              placeholder="Cari Nama Nasabah atau NIK"
              value={kataKunci}
              onChange={(e) => {
                setKataKunci(e.target.value);
                setHalamanAktif(1);
              }}
            />
          </div>

          <div className="bi-toolbar-right">
            <select
              className="bi-rt-select"
              value={filterRt}
              onChange={(e) => {
                setFilterRt(e.target.value);
                setHalamanAktif(1);
              }}
            >
              <option value="Semua">Filter RT/RW: Semua</option>
              {DAFTAR_RT.map((rt) => (
                <option key={rt} value={rt}>
                  Wilayah: {rt} / RW 009
                </option>
              ))}
            </select>

            <button
              type="button"
              className="bi-btn-tambah"
              onClick={handleBukaTambah}
            >
              <UserPlus size={16} />
              <span>Tambah Warga Baru</span>
            </button>
          </div>
        </section>

        <section className="bi-table-card">
          <div className="bi-table-top">
            <div>
              <div className="bi-table-kicker">
                <span className="bi-green-dot" />
                <span>TABEL INDUK NASABAH</span>
              </div>
              <h2 className="bi-table-title">Data Nasabah Terdaftar Desa</h2>
            </div>

            <div className="bi-status-tabs">
              <button
                type="button"
                className={`bi-status-tab ${
                  filterStatus === 'Semua' ? 'active' : ''
                }`}
                onClick={() => {
                  setFilterStatus('Semua');
                  setHalamanAktif(1);
                }}
              >
                Semua: {jumlahSemua}
              </button>
              <button
                type="button"
                className={`bi-status-tab ${
                  filterStatus === 'Aktif' ? 'active' : ''
                }`}
                onClick={() => {
                  setFilterStatus('Aktif');
                  setHalamanAktif(1);
                }}
              >
                Aktif: {jumlahAktif}
              </button>
              <button
                type="button"
                className={`bi-status-tab ${
                  filterStatus === 'Non-Aktif' ? 'active' : ''
                }`}
                onClick={() => {
                  setFilterStatus('Non-Aktif');
                  setHalamanAktif(1);
                }}
              >
                Non-Aktif: {jumlahNonAktif}
              </button>
            </div>
          </div>

          <div className="bi-table-scroll">
            <table className="bi-table">
              <thead>
                <tr>
                  <th>NO. KARTU</th>
                  <th>NAMA WARGA</th>
                  <th>ALAMAT (RT/RW)</th>
                  <th>TOTAL SALDO (RP)</th>
                  <th>STATUS</th>
                  <th>AKSI TRANSAKSI / PROFIL</th>
                </tr>
              </thead>
              <tbody>
                {dataTampil.map((item) => (
                  <tr key={item.id}>
                    <td className="td-bi-kartu">{item.noKartu}</td>
                    <td className="td-bi-nama">{item.nama}</td>
                    <td className="td-bi-alamat">
                      {item.rt} / {item.rw}
                    </td>
                    <td
                      className={`td-bi-saldo ${
                        item.saldo > 0 ? 'green' : 'muted'
                      }`}
                    >
                      {formatRupiah(item.saldo)}
                    </td>
                    <td>
                      <span
                        className={`bi-status-pill ${
                          item.status === 'Aktif' ? 'aktif' : 'nonaktif'
                        }`}
                      >
                        <i className="status-circle" />
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="bi-aksi-group">
                        <button
                          type="button"
                          className="bi-aksi-btn setor"
                          onClick={() => handleBukaSetor(item)}
                        >
                          <Plus size={12} /> Setor
                        </button>
                        <button
                          type="button"
                          className="bi-aksi-btn tarik"
                          onClick={() => handleBukaTarik(item)}
                        >
                          <ArrowUp size={12} /> Tarik
                        </button>
                        <button
                          type="button"
                          className="bi-aksi-edit"
                          onClick={() => handleBukaEdit(item)}
                        >
                          <Pencil size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          className="bi-aksi-edit"
                          style={{ color: '#dc2626', borderColor: '#fecaca' }}
                          onClick={() => setNasabahHapus(item)}
                        >
                          <Trash2 size={12} /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {Array.from({ length: jumlahBarisKosong }).map((_, idx) => (
                  <tr
                    key={`empty-${idx}`}
                    className="tr-empty-bi"
                    aria-hidden="true"
                  >
                    <td>&nbsp;</td>
                    <td>&nbsp;</td>
                    <td>&nbsp;</td>
                    <td>&nbsp;</td>
                    <td>
                      <span className="bi-status-pill empty-placeholder">
                        &nbsp;
                      </span>
                    </td>
                    <td>
                      <span className="bi-aksi-btn empty-placeholder">
                        &nbsp;
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bi-table-footer">
            <button
              type="button"
              className="bi-btn-pdf"
              onClick={() => setIsModalPdfOpen(true)}
            >
              <Download size={15} />
              <span>Unduh Rekap Nasabah (PDF)</span>
            </button>

            <div className="bi-pagination">
              {Array.from({ length: totalHalaman }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    className={`bi-page-btn ${
                      halamanAktif === page ? 'active' : ''
                    }`}
                    onClick={() => setHalamanAktif(page)}
                  >
                    {page}
                  </button>
                )
              )}
              {totalHalaman > 1 && (
                <button
                  type="button"
                  className="bi-page-btn"
                  disabled={halamanAktif >= totalHalaman}
                  onClick={() =>
                    setHalamanAktif((prev) => Math.min(totalHalaman, prev + 1))
                  }
                >
                  <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* MODAL TAMBAH WARGA BARU */}
        {isModalTambahOpen && (
          <div
            className="bimodal-overlay"
            onClick={() => setIsModalTambahOpen(false)}
          >
            <div className="bimodal-box" onClick={(e) => e.stopPropagation()}>
              <div className="bimodal-top-row">
                <span className="bimodal-badge green">
                  <UserPlus size={12} /> REGISTRASI NASABAH
                </span>
                <button
                  type="button"
                  className="bimodal-close"
                  onClick={() => setIsModalTambahOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <h3 className="bimodal-title">Tambah Warga Baru</h3>
              <p className="bimodal-sub">
                Lengkapi identitas warga untuk penerbitan nomor kartu tabungan
                sampah desa.
              </p>

              <form onSubmit={handleSimpanTambah} className="bimodal-form">
                <div className="bi-grid-2">
                  <div className="biform-group">
                    <label>NO. KARTU ANGGOTA</label>
                    <div className="bi-readonly-box">
                      <span>{nextNoKartu}</span>
                      <span className="auto-tag">OTOMATIS</span>
                    </div>
                  </div>
                  <div className="biform-group">
                    <label>NIK (16 DIGIT)</label>
                    <input
                      type="text"
                      maxLength={16}
                      placeholder="Contoh: 3578041505800001"
                      value={tambahNik}
                      onChange={(e) =>
                        setTambahNik(e.target.value.replace(/\D/g, ''))
                      }
                      className="bi-input"
                    />
                  </div>
                </div>

                <div className="biform-group">
                  <label>NAMA LENGKAP WARGA</label>
                  <input
                    type="text"
                    placeholder="Masukkan Nama Lengkap Sesuai KTP"
                    value={tambahNama}
                    onChange={(e) => setTambahNama(e.target.value)}
                    className="bi-input"
                  />
                </div>
                
                <div className="biform-group">
                    <label>JENIS KELAMIN</label>
                    <select
                      value={tambahGender}
                      onChange={(e) => setTambahGender(e.target.value)}
                      className="bi-input"
                    >
                      <option value="">Pilih Jenis Kelamin</option>
                      <option value="L">Laki-laki (Bpk.)</option>
                      <option value="P">Perempuan (Ibu)</option>
                    </select>
                  </div>

                <div className="bi-grid-2">
                  <div className="biform-group">
                    <label>WILAYAH RT</label>
                    <select
                      value={tambahRt}
                      onChange={(e) => setTambahRt(e.target.value)}
                      className="bi-input"
                    >
                      <option value="">Pilih RT (001-006)</option>
                      {DAFTAR_RT.map((rt) => (
                        <option key={rt} value={rt}>
                          {rt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="biform-group">
                    <label>WILAYAH RW</label>
                    <div className="bi-readonly-box">
                      <span>{tambahRw}</span>
                    </div>
                  </div>
                </div>

                <div className="bi-grid-2">
                  <div className="biform-group">
                    <label>SALDO AWAL</label>
                      <div className="bi-rp-input">
                      <span>Rp</span>
                      <input
                        type="text"
                        placeholder="0"
                        value={
                          tambahSaldoAwal
                            ? Number(tambahSaldoAwal).toLocaleString('id-ID')
                            : ''
                        }
                        onChange={(e) => {
                          const angkaBersih = e.target.value
                            .replace(/\D/g, '')
                            .replace(/^0+/, '');
                          setTambahSaldoAwal(angkaBersih);
                        }}
                      />
                    </div>
                  </div>
                  <div className="biform-group">
                    <label>STATUS KEANGGOTAAN</label>
                    <button
                      type="button"
                      className={`bi-status-toggle ${
                        tambahStatus === 'Aktif' ? 'aktif' : 'nonaktif'
                      }`}
                      onClick={() =>
                        setTambahStatus((prev) =>
                          prev === 'Aktif' ? 'Non-Aktif' : 'Aktif'
                        )
                      }
                    >
                      <span>• {tambahStatus}</span>
                      <CheckCircle2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="bimodal-footer">
                  <button
                    type="button"
                    className="bibtn-batal"
                    onClick={() => setIsModalTambahOpen(false)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="bibtn-primary">
                    <UserPlus size={14} /> Tambah Warga Baru
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL CATAT SETORAN SAMPAH */}
        {nasabahSetor && (
          <div className="bimodal-overlay" onClick={() => setNasabahSetor(null)}>
            <div className="bimodal-box" onClick={(e) => e.stopPropagation()}>
              <div className="bimodal-top-row">
                <span className="bimodal-badge green">PENIMBANGAN BARU</span>
                <button
                  type="button"
                  className="bimodal-close"
                  onClick={() => setNasabahSetor(null)}
                >
                  <X size={18} />
                </button>
              </div>
              <h3 className="bimodal-title">Catat Setoran Sampah</h3>
              <div className="bimodal-nasabah-chip">
                Nasabah: <strong>{nasabahSetor.nama}</strong> (
                {nasabahSetor.noKartu})
              </div>

              <form onSubmit={handleSimpanSetor} className="bimodal-form">
                <div className="biform-group">
                  <div className="bilabel-row">
                    <label>JENIS SAMPAH*</label>
                    <span>ID nasabah permanen</span>
                  </div>
                  <select
                    value={setorJenisId}
                    onChange={(e) => setSetorJenisId(e.target.value)}
                    className="bi-input"
                  >
                    <option value="">Pilih Jenis Sampah...</option>
                    {katalogSetoran.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.nama} ({formatRupiah(item.harga)}/kg)
                      </option>
                    ))}
                  </select>
                  <span className="bi-hint">
                    Harga satuan otomatis dihitung dari katalog aktif bank
                    sampah
                  </span>
                </div>

                <div className="biform-group">
                  <label>BERAT SAMPAH (KG)*</label>
                  <div className="bi-kg-input">
                    <input
                      type="text"
                      placeholder="0"
                      value={setorBerat}
                      onChange={(e) =>
                        setSetorBerat(e.target.value.replace(/[^0-9.,]/g, ''))
                      }
                    />
                    <span>KG</span>
                  </div>
                </div>

                <div className="bi-kalkulasi-box">
                  <div className="bi-kal-top">
                    <div>
                      <span className="kal-title">KALKULASI OTOMATIS</span>
                      <p className="kal-rumus">
                        {beratAngka || 0} x{' '}
                        {jenisDipilih
                          ? `${formatRupiah(jenisDipilih.harga)}/kg`
                          : 'Rp 0/kg'}
                      </p>
                    </div>
                    <div className="kal-right">
                      <span>Estimasi Total Setoran</span>
                      <strong>{formatRupiah(totalSetoranRupiah)}</strong>
                    </div>
                  </div>
                  <div className="kal-note">
                    Saldo akan langsung ditambahkan ke buku tabungan{' '}
                    {nasabahSetor.nama}
                  </div>
                </div>

                <div className="biform-group">
                  <div className="bilabel-row">
                    <label>CATATAN PETUGAS (OPSIONAL)</label>
                    <span>Opsional</span>
                  </div>
                  <input
                    type="text"
                    placeholder="Contoh: Kondisi sampah sudah dipilah"
                    value={setorCatatan}
                    onChange={(e) => setSetorCatatan(e.target.value)}
                    className="bi-input"
                  />
                </div>

                <div className="bimodal-footer">
                  <button
                    type="button"
                    className="bibtn-batal"
                    onClick={() => setNasabahSetor(null)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="bibtn-primary">
                    ✓ Simpan Setoran
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL PENARIKAN SALDO TUNAI */}
        {nasabahTarik && (
          <div className="bimodal-overlay" onClick={() => setNasabahTarik(null)}>
            <div className="bimodal-box" onClick={(e) => e.stopPropagation()}>
              <div className="bimodal-top-row">
                <span className="bimodal-badge yellow">PENARIKAN TUNAI</span>
                <button
                  type="button"
                  className="bimodal-close"
                  onClick={() => setNasabahTarik(null)}
                >
                  <X size={18} />
                </button>
              </div>
              <h3 className="bimodal-title">Penarikan Saldo Tunai</h3>
              <div className="bimodal-nasabah-chip">
                Nasabah: <strong>{nasabahTarik.nama}</strong> (
                {nasabahTarik.noKartu})
              </div>

              <div className="bi-saldo-banner">
                <div>
                  <span className="saldo-label">SALDO TERSEDIA SAAT INI</span>
                  <p className="saldo-sub">Buku Induk Tabungan</p>
                </div>
                <strong className="saldo-amount">
                  {formatRupiah(nasabahTarik.saldo)}
                </strong>
              </div>

              <form onSubmit={handleSimpanTarik} className="bimodal-form">
                <div className="biform-group">
                  <div className="bilabel-row">
                    <label>NOMINAL PENARIKAN*</label>
                    <span>Minimal Rp 1.000</span>
                  </div>
                  <div className="bi-rp-input large">
                    <span>Rp</span>
                    <input
                      type="text"
                      placeholder="0"
                      value={
                        nominalTarikAngka
                          ? nominalTarikAngka.toLocaleString('id-ID')
                          : ''
                      }
                      onChange={(e) =>
                        setTarikNominal(e.target.value.replace(/\D/g, ''))
                      }
                    />
                  </div>
                  <div className="bi-quick-amounts">
                    {[25000, 50000, 100000].map((nom) => (
                      <button
                        key={nom}
                        type="button"
                        onClick={() => setTarikNominal(String(nom))}
                      >
                        {formatRupiah(nom)}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="all-saldo"
                      onClick={() =>
                        setTarikNominal(String(nasabahTarik.saldo))
                      }
                    >
                      Semua Saldo
                    </button>
                  </div>
                </div>

                <div className="bi-sisa-box">
                  <span>Sisa Saldo Setelah Penarikan</span>
                  <strong>{formatRupiah(sisaSaldoTarik)}</strong>
                </div>

                <div className="biform-group">
                  <div className="bilabel-row">
                    <label>KETERANGAN / PENERIMA *</label>
                    <span>Petugas Kasir Balai</span>
                  </div>
                  <input
                    type="text"
                    placeholder="Penarikan tunai langsung di balai"
                    value={tarikKeterangan}
                    onChange={(e) => setTarikKeterangan(e.target.value)}
                    className="bi-input"
                  />
                </div>

                <p className="bi-verify-note">
                  Penarikan akan diverifikasi oleh Admin Petugas dan kwitansi kas
                  otomatis tercatat pada Buku Desa Kebraon.
                </p>

                <div className="bimodal-footer">
                  <button
                    type="button"
                    className="bibtn-batal"
                    onClick={() => setNasabahTarik(null)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="bibtn-primary">
                    Konfirmasi Penarikan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL EDIT DATA WARGA */}
        {nasabahEdit && (
          <div className="bimodal-overlay" onClick={() => setNasabahEdit(null)}>
            <div className="bimodal-box" onClick={(e) => e.stopPropagation()}>
              <div className="bimodal-top-row">
                <span className="bimodal-badge green">PENGEDITAN NASABAH</span>
                <button
                  type="button"
                  className="bimodal-close"
                  onClick={() => setNasabahEdit(null)}
                >
                  <X size={18} />
                </button>
              </div>
              <h3 className="bimodal-title">Edit Data Warga</h3>
              <p className="bimodal-sub">
                Perbarui Profil dan Data Domisili Nasabah.
              </p>

              <form onSubmit={handleSimpanEdit} className="bimodal-form">
                <div className="bi-grid-2">
                  <div className="biform-group">
                    <label>NO. KARTU ANGGOTA</label>
                    <div className="bi-readonly-box">
                      <span>{nasabahEdit.noKartu}</span>
                      <span className="auto-tag">PERMANEN</span>
                    </div>
                  </div>
                  <div className="biform-group">
                    <label>NIK (16 DIGIT)</label>
                    <input
                      type="text"
                      maxLength={16}
                      value={editNik}
                      onChange={(e) =>
                        setEditNik(e.target.value.replace(/\D/g, ''))
                      }
                      className="bi-input"
                    />
                  </div>
                </div>

                <div className="biform-group">
                  <label>NAMA LENGKAP WARGA</label>
                  <input
                    type="text"
                    value={editNama}
                    onChange={(e) => setEditNama(e.target.value)}
                    className="bi-input"
                  />
                </div>

                <div className="bi-grid-2">
                  <div className="biform-group">
                    <label>WILAYAH RT</label>
                    <select
                      value={editRt}
                      onChange={(e) => setEditRt(e.target.value)}
                      className="bi-input"
                    >
                      {DAFTAR_RT.map((rt) => (
                        <option key={rt} value={rt}>
                          {rt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="biform-group">
                    <label>WILAYAH RW</label>
                    <div className="bi-readonly-box">
                      <span>{nasabahEdit.rw}</span>
                      <span className="auto-tag">PERMANEN</span>
                    </div>
                  </div>
                </div>

                <div className="biform-group">
                  <label>NOMOR WHATSAPP / HP</label>
                  <input
                    type="text"
                    value={editHp}
                    onChange={(e) => setEditHp(e.target.value)}
                    className="bi-input"
                  />
                </div>

                <div className="bimodal-footer">
                  <button
                    type="button"
                    className="bibtn-batal"
                    onClick={() => setNasabahEdit(null)}
                  >
                    Batal
                  </button>
                  <button type="submit" className="bibtn-primary">
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL KONFIRMASI HAPUS WARGA */}
        {nasabahHapus && (
          <div
            className="bimodal-overlay"
            onClick={() => setNasabahHapus(null)}
          >
            <div className="bimodal-box" onClick={(e) => e.stopPropagation()}>
              <div className="bimodal-top-row">
                <span
                  className="bimodal-badge"
                  style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}
                >
                  HAPUS DATA NASABAH
                </span>
                <button
                  type="button"
                  className="bimodal-close"
                  onClick={() => setNasabahHapus(null)}
                >
                  <X size={18} />
                </button>
              </div>
              <h3 className="bimodal-title">Hapus Data Warga?</h3>
              <p className="bimodal-sub">
                Anda yakin ingin menghapus data nasabah{' '}
                <strong>{nasabahHapus.nama}</strong> ({nasabahHapus.noKartu})?
                Semua riwayat setoran terkait nasabah ini juga akan ikut terhapus
                permanen.
              </p>

              <div className="bimodal-footer">
                <button
                  type="button"
                  className="bibtn-batal"
                  onClick={() => setNasabahHapus(null)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="bibtn-primary"
                  style={{ backgroundColor: '#dc2626' }}
                  onClick={handleKonfirmasiHapus}
                >
                  <Trash2 size={14} /> Ya, Hapus Data
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL PRATINJAU PDF */}
        {isModalPdfOpen && (
          <div
            className="bimodal-overlay"
            onClick={() => setIsModalPdfOpen(false)}
          >
            <div
              className="bimodal-box pdf"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bimodal-top-row">
                <div>
                  <h3 className="bimodal-title">
                    Pratinjau Buku Tabungan Nasabah
                  </h3>
                  <p className="bimodal-sub">
                    Lembar rekapitulasi riwayat mutasi tabungan nasabah
                  </p>
                </div>
                <button
                  type="button"
                  className="bimodal-close"
                  onClick={() => setIsModalPdfOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="bi-pdf-sheet">
                <div className="pdf-sheet-head">
                  <h4>
                    BANK SAMPAH DESA KEBRAON
                    <br />
                    (REKAP TABUNGAN)
                  </h4>
                  <span className="pdf-doc-badge">Dokumen Rekap Resmi</span>
                </div>

                <div className="pdf-meta-row">
                  <span>
                    Total Nasabah: <strong>{jumlahSemua} Warga</strong>
                  </span>
                  <span>
                    Wilayah: <strong>RW 009 Desa Kebraon</strong>
                  </span>
                </div>

                <table className="pdf-mini-table">
                  <thead>
                    <tr>
                      <th>No. Kartu</th>
                      <th>Nama Warga</th>
                      <th>Wilayah</th>
                      <th>SALDO (RP)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftarNasabah.slice(0, 5).map((n) => (
                      <tr key={n.id}>
                        <td>{n.noKartu}</td>
                        <td>{n.nama}</td>
                        <td>{n.rt}</td>
                        <td>{formatRupiah(n.saldo)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="pdf-total-bar">
                  <span>TOTAL SALDO AKTIF TERKUMPUL:</span>
                  <strong>{formatRupiah(totalSaldoSemua)}</strong>
                </div>
              </div>

              <div className="bimodal-footer">
                <button
                  type="button"
                  className="bibtn-batal"
                  onClick={() => setIsModalPdfOpen(false)}
                >
                  Batal
                </button>
                <button
                  type="button"
                  className="bibtn-primary"
                  onClick={handleSimpanPdf}
                >
                  <Download size={14} /> Simpan sebagai PDF
                </button>
              </div>
            </div>
          </div>
        )}

        {alertBox && (
          <div className={`bialert-card ${alertBox.tipe}`}>
            <div className={`bialert-icon ${alertBox.tipe}`}>
              {alertBox.tipe === 'success' ? (
                <CheckCircle2 size={20} />
              ) : (
                <AlertCircle size={20} />
              )}
            </div>
            <div>
              <p className="bialert-title">{alertBox.judul}</p>
              <p className="bialert-desc">{alertBox.pesan}</p>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default BukuIndukNasabah;