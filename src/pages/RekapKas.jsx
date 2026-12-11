import React, { useState, useEffect } from 'react';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Recycle,
  ChevronRight,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { supabase } from '../supabaseClient';
import './RekapKas.css';

const DATA_BULANAN = [
  { bulan: 'Jun', pemasukan: 2800, pengeluaran: 1950 },
  { bulan: 'Jul', pemasukan: 3250, pengeluaran: 2300 },
  { bulan: 'Ags', pemasukan: 3600, pengeluaran: 2500 },
  { bulan: 'Sep', pemasukan: 3400, pengeluaran: 3150 },
  { bulan: 'Okt', pemasukan: 4200, pengeluaran: 2850 },
  { bulan: 'Nov', pemasukan: 4740, pengeluaran: 3540 },
];

const KOMPOSISI_SAMPAH = [
  { nama: 'Plastik', persen: '42%', berat: '995 Kg', warna: '#059669' },
  { nama: 'Kertas', persen: '28%', berat: '664 Kg', warna: '#2563eb' },
  { nama: 'Logam', persen: '18%', berat: '427 Kg', warna: '#f59e0b' },
  { nama: 'Kaca', persen: '12%', berat: '284 Kg', warna: '#2dd4bf' },
];

const ITEMS_PER_PAGE = 5;

const formatRupiah = (angka) => {
  return 'Rp ' + Number(angka || 0).toLocaleString('id-ID');
};

const RekapKas = () => {
  const [daftarMutasi, setDaftarMutasi] = useState([]);
  const [totalNasabahCount, setTotalNasabahCount] = useState(0);
  const [filterMutasi, setFilterMutasi] = useState('Semua Mutasi');
  const [halamanAktif, setHalamanAktif] = useState(1);

  useEffect(() => {
    const fetchRekap = async () => {
      const [resKas, resNasabah] = await Promise.all([
        supabase
          .from('mutasi_kas')
          .select('*')
          .order('id', { ascending: false }),
        supabase
          .from('users_nasabah')
          .select('id', { count: 'exact', head: true }),
      ]);

      if (!resKas.error && resKas.data) {
        setDaftarMutasi(resKas.data);
      }
      if (!resNasabah.error && resNasabah.count !== null) {
        setTotalNasabahCount(resNasabah.count);
      }
    };

    fetchRekap();
  }, []);

  const totalMasuk = daftarMutasi
    .filter((m) => m.tipe === 'Pemasukan')
    .reduce((acc, m) => acc + Number(m.jumlah || 0), 0);

  const totalKeluar = daftarMutasi
    .filter((m) => m.tipe === 'Pengeluaran')
    .reduce((acc, m) => acc + Number(m.jumlah || 0), 0);

  const kasUtama = Math.max(0, totalMasuk - totalKeluar);

  const dataTerfilter = daftarMutasi.filter((item) => {
    if (filterMutasi === 'Semua Mutasi') return true;
    return item.tipe === filterMutasi;
  });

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

  const maxChartVal = 5000;

  return (
    <AdminLayout>
      <div className="rekap-page">
        <section className="rekap-summary-grid">
          <div className="rekap-stat-card">
            <div className="stat-card-top">
              <span className="stat-card-label">KAS UTAMA</span>
              <span className="stat-card-icon neutral">
                <Wallet size={17} />
              </span>
            </div>
            <p className="stat-card-value green">{formatRupiah(kasUtama)}</p>
            <p className="stat-card-sub">Saldo Bersih Kas Desa</p>
            <div className="stat-card-divider" />
            <span className="stat-card-foot green">Tersinkronisasi</span>
          </div>

          <div className="rekap-stat-card">
            <div className="stat-card-top">
              <span className="stat-card-label">TOTAL KAS MASUK</span>
              <span className="stat-card-icon green">
                <ArrowDownLeft size={17} />
              </span>
            </div>
            <p className="stat-card-value">{formatRupiah(totalMasuk)}</p>
            <p className="stat-card-sub">Akumulasi Pemasukan</p>
            <div className="stat-card-divider" />
            <span className="stat-card-foot green">+12.4% MoM</span>
          </div>

          <div className="rekap-stat-card">
            <div className="stat-card-top">
              <span className="stat-card-label">TOTAL KAS KELUAR</span>
              <span className="stat-card-icon red">
                <ArrowUpRight size={17} />
              </span>
            </div>
            <p className="stat-card-value">{formatRupiah(totalKeluar)}</p>
            <p className="stat-card-sub">Penarikan Tunai &amp; Ops</p>
            <div className="stat-card-divider" />
            <span className="stat-card-foot red">Terkendali</span>
          </div>

          <div className="rekap-stat-card">
            <div className="stat-card-top">
              <span className="stat-card-label">TOTAL SAMPAH TERKELOLA</span>
              <span className="stat-card-icon green">
                <Recycle size={17} />
              </span>
            </div>
            <p className="stat-card-value">2.370 Kg</p>
            <p className="stat-card-sub">Akumulasi RT 001-006</p>
            <div className="stat-card-divider" />
            <span className="stat-card-foot green">
              {totalNasabahCount} Nasabah
            </span>
          </div>
        </section>

        <section className="rekap-charts-grid">
          <div className="rekap-chart-card">
            <div className="chart-card-header">
              <h2 className="chart-card-title">
                Arus Kas Masuk vs Keluar Bulanan{' '}
                <span>(Jun - Nov 2026)</span>
              </h2>
              <div className="chart-legend-row">
                <span className="legend-item">
                  <i className="dot-box masuk" /> Pemasukan
                </span>
                <span className="legend-item">
                  <i className="dot-box keluar" /> Pengeluaran
                </span>
              </div>
            </div>

            <div className="bar-chart-area">
              <div className="y-axis-labels">
                <span>5000</span>
                <span>4000</span>
                <span>3000</span>
                <span>2000</span>
                <span>1000</span>
                <span>0</span>
              </div>

              <div className="bars-plot-wrapper">
                <div className="grid-lines">
                  <div />
                  <div />
                  <div />
                  <div />
                  <div />
                  <div />
                </div>

                <div className="bars-columns">
                  {DATA_BULANAN.map((d) => (
                    <div key={d.bulan} className="month-col">
                      <div className="bar-pair">
                        <div
                          className="bar-rect masuk"
                          style={{
                            height: `${(d.pemasukan / maxChartVal) * 100}%`,
                          }}
                          title={`Pemasukan ${d.bulan}: Rp ${d.pemasukan}.000`}
                        />
                        <div
                          className="bar-rect keluar"
                          style={{
                            height: `${(d.pengeluaran / maxChartVal) * 100}%`,
                          }}
                          title={`Pengeluaran ${d.bulan}: Rp ${d.pengeluaran}.000`}
                        />
                      </div>
                      <span className="month-label">{d.bulan}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="chart-card-footer">
              Rata-rata rasio pemasukan : pengeluaran ={' '}
              <strong>1.35 : 1.00</strong>
            </div>
          </div>

          <div className="rekap-chart-card">
            <div className="chart-card-header border-bottom">
              <h2 className="chart-card-title">
                Komposisi Sampah Terkelola
              </h2>
            </div>

            <div className="donut-wrapper">
              <div className="donut-ring">
                <div className="donut-hole">
                  <span className="donut-total-label">TOTAL</span>
                  <strong className="donut-total-num">2.370</strong>
                  <span className="donut-total-unit">Kilogram</span>
                </div>
              </div>
            </div>

            <div className="komposisi-list">
              {KOMPOSISI_SAMPAH.map((item) => (
                <div key={item.nama} className="komposisi-row">
                  <div className="komposisi-left">
                    <span
                      className="komposisi-dot"
                      style={{ backgroundColor: item.warna }}
                    />
                    <span className="komposisi-name">{item.nama}</span>
                  </div>
                  <div className="komposisi-right">
                    <span className="komposisi-pct">{item.persen}</span>
                    <span className="komposisi-kg">{item.berat}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rekap-table-card">
          <div className="rekap-table-header">
            <div className="rekap-table-title-group">
              <h2 className="rekap-table-title">Mutasi Kas Terakhir</h2>
              <span className="badge-realtime-kas">
                Data Real-time BASDIKA
              </span>
            </div>

            <div className="rekap-filter-tabs">
              {['Semua Mutasi', 'Pemasukan', 'Pengeluaran'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`rekap-tab-btn ${
                    filterMutasi === tab ? 'active' : ''
                  }`}
                  onClick={() => {
                    setFilterMutasi(tab);
                    setHalamanAktif(1);
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="rekap-table-scroll">
            <table className="rekap-table">
              <thead>
                <tr>
                  <th>TANGGAL &amp; JAM</th>
                  <th>NO. BUKTI / REF</th>
                  <th>URAIAN TRANSAKSI KAS</th>
                  <th>TIPE MUTASI</th>
                  <th>JUMLAH KAS (RP)</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {dataTampil.map((row) => (
                  <tr key={row.id}>
                    <td className="td-waktu">
                      <div>{row.tanggal}</div>
                      <span>{row.jam}</span>
                    </td>
                    <td className="td-ref">{row.no_bukti}</td>
                    <td className="td-uraian">
                      <p>{row.uraian}</p>
                      <span>{row.sub_uraian}</span>
                    </td>
                    <td>
                      <span
                        className={`pill-tipe ${
                          row.tipe === 'Pemasukan' ? 'masuk' : 'keluar'
                        }`}
                      >
                        {row.tipe}
                      </span>
                    </td>
                    <td
                      className={`td-jumlah ${
                        row.tipe === 'Pemasukan' ? 'plus' : 'minus'
                      }`}
                    >
                      {row.tipe === 'Pemasukan' ? '+ ' : '- '}
                      {formatRupiah(row.jumlah)}
                    </td>
                    <td>
                      <span className="pill-status-verif">{row.status}</span>
                    </td>
                  </tr>
                ))}

                {Array.from({ length: jumlahBarisKosong }).map((_, idx) => (
                  <tr
                    key={`empty-${idx}`}
                    className="tr-empty-rekap"
                    aria-hidden="true"
                  >
                    <td className="td-waktu">
                      <div>&nbsp;</div>
                      <span>&nbsp;</span>
                    </td>
                    <td className="td-ref">&nbsp;</td>
                    <td className="td-uraian">
                      <p>&nbsp;</p>
                      <span>&nbsp;</span>
                    </td>
                    <td>
                      <span className="pill-tipe empty-placeholder">&nbsp;</span>
                    </td>
                    <td className="td-jumlah">&nbsp;</td>
                    <td>
                      <span className="pill-status-verif empty-placeholder">
                        &nbsp;
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rekap-table-footer">
            <p className="rekap-count-info">
              Menampilkan <strong>{dataTampil.length}</strong> dari{' '}
              <strong>{dataTerfilter.length}</strong> Transaksi Terdata
            </p>

            <div className="rekap-pagination">
              {Array.from({ length: totalHalaman }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    className={`rekap-page-btn ${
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
                  className="rekap-page-btn"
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
      </div>
    </AdminLayout>
  );
};

export default RekapKas;