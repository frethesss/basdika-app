import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IdCard,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeftCircle,
  ShieldCheck,
  AlertCircle,
  LockKeyhole,
  MessageCircle,
} from 'lucide-react';
import { supabase } from '../supabaseClient';
import logoBasdika from '../assets/logo-banksampah.png';
import './LoginPengurus.css';

const LoginPengurus = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [errorUsername, setErrorUsername] = useState('');
  const [errorPassword, setErrorPassword] = useState('');
  const [bannerError, setBannerError] = useState(false);
  const [sisaPercobaan, setSisaPercobaan] = useState(3);

  const [isLupaSandi, setIsLupaSandi] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    const cleanUser = username.trim().toUpperCase();
    const cleanPass = password.trim();

    let hasEmptyError = false;
    setBannerError(false);

    if (!cleanUser) {
      setErrorUsername('ID Pengurus wajib diisi');
      hasEmptyError = true;
    } else {
      setErrorUsername('');
    }

    if (!cleanPass) {
      setErrorPassword('Kata sandi tidak boleh kosong');
      hasEmptyError = true;
    } else {
      setErrorPassword('');
    }

    if (hasEmptyError) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('akun_pengurus')
      .select('*')
      .eq('username', cleanUser)
      .eq('password', cleanPass)
      .maybeSingle();
    setLoading(false);

    if (!error && data) {
      localStorage.setItem('basdika_admin', JSON.stringify(data));
      navigate('/dashboard-pengurus/buku-induk');
    } else {
      const sisaBaru = Math.max(0, sisaPercobaan - 1);
      setSisaPercobaan(sisaBaru);
      setBannerError(true);
      setErrorPassword('Kata sandi tidak cocok dengan ID Pengurus');
    }
  };

  const handleHubungiAdmin = () => {
    const pesan = encodeURIComponent(
      'Halo Admin Utama Bank Sampah Desa Kebraon, saya pengurus ingin meminta bantuan reset kata sandi akun.'
    );
    window.open(`https://wa.me/6281234567890?text=${pesan}`, '_blank');
  };

  const handleKembaliKeLogin = () => {
    setUsername('');
    setPassword('');
    setShowPassword(false);
    setErrorUsername('');
    setErrorPassword('');
    setBannerError(false);
    setIsLupaSandi(false);
  };

  return (
    <div className="login-page">
      {!isLupaSandi ? (
        <div className="login-card">
          <div className="login-header">
            <img
              src={logoBasdika}
              alt="Logo BASDIKA"
              className="login-logo-img"
            />
            <h1 className="login-title">Login Pengurus Bank Sampah</h1>
            <p className="login-subtitle">
              Portal authentikasi pengurus Bank Sampah Desa Kebraon
            </p>
          </div>

          {bannerError && (
            <div className="login-alert-banner">
              <AlertCircle size={18} className="alert-banner-icon" />
              <div className="alert-banner-content">
                <p className="alert-banner-title">Kredensial Tidak Sesuai</p>
                <p className="alert-banner-desc">
                  ID Pengurus atau Kata Sandi yang dimasukkan salah.{' '}
                  <strong>
                    Sisa kesempatan: {sisaPercobaan} kali percobaan.
                  </strong>
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="login-form" noValidate>
            <div className="form-group">
              <div className="label-row">
                <label htmlFor="username-pengurus">
                  USERNAME / ID PENGURUS
                </label>
              </div>
              <div
                className={`input-wrapper ${
                  errorUsername ? 'has-error' : ''
                }`}
              >
                <IdCard size={17} className="input-icon-left" />
                <input
                  id="username-pengurus"
                  type="text"
                  autoComplete="off"
                  placeholder="Contoh: ADM-DESA-009"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              {errorUsername && (
                <p className="field-error-text">
                  <AlertCircle size={13} />
                  <span>{errorUsername}</span>
                </p>
              )}
            </div>

            <div className="form-group">
              <div className="label-row">
                <label htmlFor="password-pengurus">KATA SANDI</label>
                <button
                  type="button"
                  className="btn-lupa-sandi"
                  onClick={() => setIsLupaSandi(true)}
                >
                  Lupa Kata Sandi?
                </button>
              </div>
              <div
                className={`input-wrapper ${
                  errorPassword ? 'has-error' : ''
                }`}
              >
                <Lock size={16} className="input-icon-left" />
                <input
                  id="password-pengurus"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="btn-toggle-eye"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? 'Sembunyikan kata sandi'
                      : 'Tampilkan kata sandi'
                  }
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errorPassword && (
                <p className="field-error-text">
                  <AlertCircle size={13} />
                  <span>{errorPassword}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn-masuk-sistem"
              disabled={loading}
            >
              <span>{loading ? 'Memverifikasi...' : 'Masuk Sistem'}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <button
            type="button"
            className="btn-kembali-beranda"
            onClick={() => navigate('/')}
          >
            <ArrowLeftCircle size={15} />
            <span>Kembali ke Beranda</span>
          </button>

          <div className="security-notice-box">
            <ShieldCheck size={18} className="security-icon" />
            <p>
              <strong>Peringatan Keamanan:</strong> Akses terbatas hanya untuk
              pengurus terdaftar RT/RW. Semua upaya authentikasi dicatat secara
              digital.
            </p>
          </div>
        </div>
      ) : (
        <div className="login-card lupa-card">
          <div className="lupa-icon-circle">
            <LockKeyhole size={28} />
          </div>

          <h2 className="lupa-title">LUPA KATA SANDI?</h2>
          <p className="lupa-desc">
            Demi keamanan data kas desa, reset kata sandi hanya dapat dilakukan
            oleh Admin Utama Bank Sampah Desa Kebraon. Silahkan hubungi admin
            utama untuk bantuan.
          </p>

          <div className="lupa-actions">
            <button
              type="button"
              className="btn-hubungi-wa"
              onClick={handleHubungiAdmin}
            >
              <span>Hubungi Via WhatsApp</span>
              <MessageCircle size={17} />
            </button>

            <button
              type="button"
              className="btn-kembali-login"
              onClick={handleKembaliKeLogin}
            >
              <ArrowLeftCircle size={16} />
              <span>Kembali ke Login</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPengurus;