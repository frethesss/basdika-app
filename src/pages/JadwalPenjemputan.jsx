import React, { useState, useEffect } from 'react';
import {
  Plus,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { supabase } from '../supabaseClient';
import './JadwalPenjemputan.css';

const JadwalPenjemputan = () => {
  const [daftarJadwal, setDaftarJadwal] = useState([]);

  const [jadwalEdit, setJadwalEdit] = useState(null);
  const [editHari, setEditHari] = useState('');
  const [editJamMulai, setEditJamMulai] = useState('');
  const [editJamSelesai, setEditJamSelesai] = useState('');
  const [editLokasi, setEditLokasi] = useState('');
  const [editCatatan, setEditCatatan] = useState('');
  const [editTampil, setEditTampil] = useState(true);

  const [isModalTambahOpen, setIsModalTambahOpen] = useState(false);
  const [tambahHari, setTambahHari] = useState('');
  const [tambahJamMulai, setTambahJamMulai] = useState('');
  const [tambahJamSelesai, setTambahJamSelesai] = useState('');
  const [tambahLokasi, setTambahLokasi] = useState('');
  const [tambahCatatan, setTambahCatatan] = useState('');
  const [tambahTampil, setTambahTampil] = useState(true);

  const [notifikasi, setNotifikasi] = useState(null);

  const fetchJadwal = async () => {
    const { data, error } = await supabase
      .from('jadwal_operasional')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && data) {
      const mapped = data.map((row) => ({
        id: row.id,
        hariOperasional: row.hari_operasional,
        hariModal: row.hari_modal,
        jamMulai: row.jam_mulai,
        jamSelesai: row.jam_selesai,
        frekuensiText: row.frekuensi_text,
        lokasi: row.lokasi,
        catatan: row.catatan,
        status: row.status,
        tampilBeranda: row.tampil_beranda,
      }));
      setDaftarJadwal(mapped);
    }
  };

  useEffect(() => {
    fetchJadwal();
  }, []);

  const tampilkanNotif = (judul, pesan) => {
    setNotifikasi({ judul, pesan });
    setTimeout(() => {
      setNotifikasi(null);
    }, 4500);
  };

  const handleBukaEdit = (item) => {
    setJadwalEdit(item);
    setEditHari(item.hariModal || item.hariOperasional);
    setEditJamMulai(item.jamMulai);
    setEditJamSelesai(item.jamSelesai);
    setEditLokasi(item.lokasi);
    setEditCatatan(item.catatan || '');
    setEditTampil(item.tampilBeranda);
  };

  const handleSimpanEdit = async (e) => {
    e.preventDefault();
    if (
      !editHari.trim() ||
      !editJamMulai.trim() ||
      !editJamSelesai.trim() ||
      !editLokasi.trim()
    ) {
      return;
    }

    const jamMulaiClean = editJamMulai.trim().replace(':', '.');
    const jamSelesaiClean = editJamSelesai.trim().replace(':', '.');
    const jamTanpaWib = jamMulaiClean.replace(/\s*WIB/i, '');

    const jamMulaiFinal = jamMulaiClean.includes('WIB')
      ? jamMulaiClean
      : `${jamMulaiClean} WIB`;
    const jamSelesaiFinal = jamSelesaiClean.includes('WIB')
      ? jamSelesaiClean
      : `${jamSelesaiClean} WIB`;

    const { error } = await supabase
      .from('jadwal_operasional')
      .update({
        hari_modal: editHari.trim(),
        jam_mulai: jamMulaiFinal,
        jam_selesai: jamSelesaiFinal,
        lokasi: editLokasi.trim(),
        catatan: editCatatan.trim(),
        tampil_beranda: editTampil,
      })
      .eq('id', jadwalEdit.id);

    if (!error) {
      await fetchJadwal();
      const namaLokasiSingkat = editLokasi.split('(')[0].trim();
      tampilkanNotif(
        'Jadwal Berhasil Diperbarui',
        `Jam layanan hari ${editHari.trim()} untuk ${namaLokasiSingkat} diperbarui menjadi pukul ${jamTanpaWib} - ${jamSelesaiFinal}.`
      );
      setJadwalEdit(null);
    }
  };

  const handleBukaTambah = () => {
    setTambahHari('');
    setTambahJamMulai('');
    setTambahJamSelesai('');
    setTambahLokasi('');
    setTambahCatatan('');
    setTambahTampil(true);
    setIsModalTambahOpen(true);
  };

  const handleSimpanTambah = async (e) => {
    e.preventDefault();
    if (
      !tambahHari.trim() ||
      !tambahJamMulai.trim() ||
      !tambahJamSelesai.trim() ||
      !tambahLokasi.trim()
    ) {
      return;
    }

    const nomorUrut = String(daftarJadwal.length + 1).padStart(2, '0');
    const newId = `JDW-${nomorUrut}`;
    const jamMulaiClean = tambahJamMulai.trim().replace(':', '.');
    const jamSelesaiClean = tambahJamSelesai.trim().replace(':', '.');

    const jamMulaiFinal = jamMulaiClean.includes('WIB')
      ? jamMulaiClean
      : `${jamMulaiClean} WIB`;
    const jamSelesaiFinal = jamSelesaiClean.includes('WIB')
      ? jamSelesaiClean
      : `${jamSelesaiClean} WIB`;

    const { error } = await supabase.from('jadwal_operasional').insert([
      {
        id: newId,
        hari_operasional: tambahHari.trim(),
        hari_modal: tambahHari.trim(),
        jam_mulai: jamMulaiFinal,
        jam_selesai: jamSelesaiFinal,
        frekuensi_text: 'Rutin',
        lokasi: tambahLokasi.trim(),
        catatan: tambahCatatan.trim(),
        status: 'Buka Rutin',
        tampil_beranda: tambahTampil,
      },
    ]);

    if (!error) {
      await fetchJadwal();
      setIsModalTambahOpen(false);
      tampilkanNotif(
        'Jadwal Baru Berhasil Ditambahkan',
        `Jadwal operasional ${tambahHari.trim()} di ${tambahLokasi.trim()} telah ditambahkan.`
      );
    }
  };

  const isEditValid =
    editHari.trim().length > 0 &&
    editJamMulai.trim().length > 0 &&
    editJamSelesai.trim().length > 0 &&
    editLokasi.trim().length > 0;

  const isTambahValid =
    tambahHari.trim().length > 0 &&
    tambahJamMulai.trim().length > 0 &&
    tambahJamSelesai.trim().length > 0 &&
    tambahLokasi.trim().length > 0;

  const jadwalPertama = daftarJadwal[0] || {
    hariOperasional: 'Minggu',
    jamMulai: '08.00 WIB',
    status: 'Buka Rutin',
  };

  return (
    <AdminLayout>
      <div className="jadwal-admin-page">
        <div className="jadwal-admin-header">
          <div>
            <h1 className="jadwal-admin-title">
              Manajemen Jadwal Penjemputan &amp; Penimbangan
            </h1>
            <p className="jadwal-admin-subtitle">
              Kelola jadwal rutin operasional pos bank sampah untuk informasi
              warga
            </p>
          </div>

          <button
            type="button"
            className="btn-tambah-jadwal"
            onClick={handleBukaTambah}
          >
            <Plus size={16} />
            <span>Tambah Jadwal Baru</span>
          </button>
        </div>

        <section className="jadwal-summary-grid">
          <div className="jadwal-stat-card">
            <div className="jstat-top">
              <span className="jstat-label">JADWAL AKTIF</span>
              <span className="jstat-icon">
                <Calendar size={17} />
              </span>
            </div>
            <p className="jstat-big">{daftarJadwal.length} Sesi Rutin</p>
          </div>

          <div className="jadwal-stat-card">
            <div className="jstat-top">
              <span className="jstat-label">POS PENIMBANGAN</span>
              <span className="jstat-icon">
                <MapPin size={17} />
              </span>
            </div>
            <p className="jstat-big">Balai RW 009</p>
            <span className="jstat-sub">Cakupan RT 001 - RT 006</span>
          </div>

          <div className="jadwal-stat-card">
            <div className="jstat-top">
              <span className="jstat-label">JADWAL TERDEKAT</span>
              <span className="jstat-icon">
                <Clock size={17} />
              </span>
            </div>
            <p className="jstat-big">
              {jadwalPertama.hariOperasional.replace(/^Hari\s+/i, '')},
              <br />
              {jadwalPertama.jamMulai}
            </p>
            <span className="jstat-sub">Status: {jadwalPertama.status}</span>
          </div>
        </section>

        <section className="jadwal-table-card">
          <div className="jadwal-table-header">
            <h2>Daftar Jadwal Operasional</h2>
            <p>
              Menampilkan seluruh jadwal rutin penimbangan dan penjemputan
              sampah warga
            </p>
          </div>

          <div className="jadwal-table-scroll">
            <table className="jadwal-table">
              <thead>
                <tr>
                  <th>ID JADWAL</th>
                  <th>HARI OPERASIONAL</th>
                  <th>JAM LAYANAN</th>
                  <th>TITIK LOKASI / POS</th>
                  <th>STATUS</th>
                  <th>AKSI</th>
                </tr>
              </thead>
              <tbody>
                {daftarJadwal.map((item) => {
                  const jamMulaiAngka = item.jamMulai.replace(/\s*WIB/i, '');
                  return (
                    <tr key={item.id}>
                      <td className="td-id-jadwal">{item.id}</td>
                      <td className="td-hari-jadwal">{item.hariOperasional}</td>
                      <td className="td-jam-jadwal">
                        {item.frekuensiText} ({jamMulaiAngka} -{' '}
                        {item.jamSelesai})
                      </td>
                      <td className="td-lokasi-jadwal">{item.lokasi}</td>
                      <td>
                        <span className="badge-buka-rutin">{item.status}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-ubah-jadwal"
                          onClick={() => handleBukaEdit(item)}
                        >
                          Ubah Jadwal
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {jadwalEdit && (
          <div className="jmodal-overlay" onClick={() => setJadwalEdit(null)}>
            <div className="jmodal-box" onClick={(e) => e.stopPropagation()}>
              <div className="jmodal-header">
                <h3>Ubah Jadwal Penjemputan</h3>
                <button
                  type="button"
                  className="jmodal-close"
                  onClick={() => setJadwalEdit(null)}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSimpanEdit} className="jmodal-body">
                <div className="jform-group">
                  <label>Hari Operasional</label>
                  <input
                    type="text"
                    value={editHari}
                    onChange={(e) => setEditHari(e.target.value)}
                    className="jinput"
                  />
                </div>

                <div className="jform-row-two">
                  <div className="jform-group">
                    <label>Jam Mulai</label>
                    <input
                      type="text"
                      value={editJamMulai}
                      onChange={(e) => setEditJamMulai(e.target.value)}
                      className="jinput"
                    />
                  </div>
                  <div className="jform-group">
                    <label>Jam Selesai</label>
                    <input
                      type="text"
                      value={editJamSelesai}
                      onChange={(e) => setEditJamSelesai(e.target.value)}
                      className="jinput"
                    />
                  </div>
                </div>

                <div className="jform-group">
                  <label>Titik Lokasi / Cakupan RW</label>
                  <input
                    type="text"
                    value={editLokasi}
                    onChange={(e) => setEditLokasi(e.target.value)}
                    className="jinput"
                  />
                </div>

                <div className="jform-group">
                  <label>Catatan Untuk Warga</label>
                  <textarea
                    rows={3}
                    value={editCatatan}
                    onChange={(e) => setEditCatatan(e.target.value)}
                    className="jtextarea"
                  />
                </div>

                <label className="jtoggle-row">
                  <input
                    type="checkbox"
                    checked={editTampil}
                    onChange={(e) => setEditTampil(e.target.checked)}
                  />
                  <span>Tampilkan di Beranda Warga</span>
                </label>

                <div className="jmodal-footer">
                  <button
                    type="button"
                    className="jbtn-batal"
                    onClick={() => setJadwalEdit(null)}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="jbtn-simpan"
                    disabled={!isEditValid}
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {isModalTambahOpen && (
          <div
            className="jmodal-overlay"
            onClick={() => setIsModalTambahOpen(false)}
          >
            <div className="jmodal-box" onClick={(e) => e.stopPropagation()}>
              <div className="jmodal-header">
                <h3>Tambah Jadwal Penjemputan Baru</h3>
                <button
                  type="button"
                  className="jmodal-close"
                  onClick={() => setIsModalTambahOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSimpanTambah} className="jmodal-body">
                <div className="jform-group">
                  <label>Hari Operasional</label>
                  <input
                    type="text"
                    placeholder="Contoh: Setiap Hari Jumat / Minggu ke-2"
                    value={tambahHari}
                    onChange={(e) => setTambahHari(e.target.value)}
                    className="jinput"
                  />
                </div>

                <div className="jform-row-two">
                  <div className="jform-group">
                    <label>Jam Mulai</label>
                    <input
                      type="text"
                      placeholder="09:00 WIB"
                      value={tambahJamMulai}
                      onChange={(e) => setTambahJamMulai(e.target.value)}
                      className="jinput"
                    />
                  </div>
                  <div className="jform-group">
                    <label>Jam Selesai</label>
                    <input
                      type="text"
                      placeholder="12:00 WIB"
                      value={tambahJamSelesai}
                      onChange={(e) => setTambahJamSelesai(e.target.value)}
                      className="jinput"
                    />
                  </div>
                </div>

                <div className="jform-group">
                  <label>Titik Lokasi / Cakupan RW</label>
                  <input
                    type="text"
                    placeholder="Contoh: Pos Kamling RT 004, RW 009, Desa Kebraon"
                    value={tambahLokasi}
                    onChange={(e) => setTambahLokasi(e.target.value)}
                    className="jinput"
                  />
                </div>

                <div className="jform-group">
                  <label>Catatan Untuk Warga</label>
                  <textarea
                    rows={3}
                    placeholder="Tuliskan catatan operasional untuk warga (opsional)..."
                    value={tambahCatatan}
                    onChange={(e) => setTambahCatatan(e.target.value)}
                    className="jtextarea"
                  />
                </div>

                <label className="jtoggle-row">
                  <input
                    type="checkbox"
                    checked={tambahTampil}
                    onChange={(e) => setTambahTampil(e.target.checked)}
                  />
                  <span>Tampilkan di Beranda Warga</span>
                </label>

                <div className="jmodal-footer">
                  <button
                    type="button"
                    className="jbtn-batal"
                    onClick={() => setIsModalTambahOpen(false)}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="jbtn-simpan"
                    disabled={!isTambahValid}
                  >
                    Simpan Jadwal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {notifikasi && (
          <div className="jtoast-banner">
            <div className="jtoast-icon">
              <CheckCircle2 size={18} />
            </div>
            <div className="jtoast-content">
              <p className="jtoast-title">{notifikasi.judul}</p>
              <p className="jtoast-desc">{notifikasi.pesan}</p>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default JadwalPenjemputan;