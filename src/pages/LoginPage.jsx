import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Icon, KelasKuLogo } from '../components/Icons';
import { useApp } from '../context/AppContext';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'guru' ? 'guru' : 'mahasiswa';
  const initialEmail = searchParams.get('email') || '';

  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '', form: '' });
  const [submitting, setSubmitting] = useState(false);

  const { login, showToast } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const qRole = searchParams.get('role');
    const qEmail = searchParams.get('email');
    if (qRole === 'guru' || qRole === 'mahasiswa') setRole(qRole);
    if (qEmail) setEmail(qEmail);
  }, [searchParams]);

  const isTeacher = role === 'guru';

  const switchRole = (nextRole) => {
    setRole(nextRole);
    setEmail('');
    setPassword('');
    setErrors({ email: '', password: '', form: '' });
  };

  const validate = () => {
    const next = { email: '', password: '', form: '' };
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      next.email = 'Email kampus wajib diisi.';
    } else if (!cleanEmail.includes('@')) {
      next.email = 'Masukkan alamat email kampus yang valid.';
    }
    if (password.trim().length < 4) {
      next.password = 'Kata sandi minimal 4 karakter.';
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErr = validate();
    setErrors(nextErr);
    if (nextErr.email || nextErr.password) return;

    setSubmitting(true);
    try {
      const loggedUser = await login({ role, identifier: email.trim(), password: password.trim() });
      showToast(`Selamat datang, ${loggedUser.nama}`, 'sukses');
      if (loggedUser.role === 'guru') {
        navigate(`/kelas/${loggedUser.assignedClassId || 'imk'}`, { replace: true });
      } else {
        navigate('/kelas', { replace: true });
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, form: err.message }));
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-top">
        <Link to="/" className="login-back" aria-label="Kembali ke pilih akun">
          <Icon name="arrowLeft" size={20} />
        </Link>
        <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-muted)' }}>
          Pilih Akun Lain
        </span>
      </div>

      <div className="login-header">
        <KelasKuLogo size={62} idPrefix="login" />
        <h1>Masuk ke KelasKu</h1>
        <p>{isTeacher ? 'Akses khusus Dosen Pengampu' : 'Masuk dengan email kampus mahasiswa Anda'}</p>
      </div>

      {/* Pemilih 2 Jalur: Mahasiswa & Guru */}
      <div className="tabs" role="tablist" aria-label="Jalur login">
        <button
          type="button"
          role="tab"
          aria-selected={!isTeacher}
          className={`tab-btn${!isTeacher ? ' active' : ''}`}
          onClick={() => switchRole('mahasiswa')}
        >
          <Icon name="graduationCap" size={17} />
          <span>Mahasiswa</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isTeacher}
          className={`tab-btn${isTeacher ? ' active-teacher' : ''}`}
          onClick={() => switchRole('guru')}
        >
          <Icon name="briefcase" size={17} />
          <span>Guru / Dosen</span>
        </button>
      </div>

      <form className="glass-panel login-card" onSubmit={handleSubmit} noValidate>
        {errors.form && (
          <div className="alert alert-danger" role="alert" style={{ marginBottom: 'var(--space-md)' }}>
            <span className="alert-icon"><Icon name="alertTriangle" size={16} /></span>
            <span>{errors.form}</span>
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="login-email">
            Email Kampus <span className="required" aria-label="wajib">*</span>
          </label>
          <input
            id="login-email"
            type="email"
            className={`form-input${errors.email ? ' error' : ''}`}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors(prev => ({ ...prev, email: '', form: '' }));
            }}
            placeholder={isTeacher ? 'nama@staff.gunadarma.ac.id' : 'nama@student.gunadarma.ac.id'}
            autoComplete="username"
          />
          <span className="form-error" role="alert">{errors.email}</span>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="login-pass">
            Kata Sandi <span className="required" aria-label="wajib">*</span>
          </label>
          <input
            id="login-pass"
            type="password"
            className={`form-input${errors.password ? ' error' : ''}`}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors(prev => ({ ...prev, password: '', form: '' }));
            }}
            placeholder="Masukkan kata sandi"
            autoComplete="current-password"
          />
          <span className="form-error" role="alert">{errors.password}</span>
        </div>

        <button
          type="submit"
          className={`btn ${isTeacher ? 'btn-teacher' : 'btn-primary'} btn-block`}
          disabled={submitting}
        >
          <Icon name="lock" size={17} />
          <span>
            {submitting
              ? 'Memverifikasi...'
              : isTeacher
                ? 'Masuk ke Kelas'
                : 'Masuk sebagai Mahasiswa'}
          </span>
        </button>
      </form>
    </div>
  );
}
