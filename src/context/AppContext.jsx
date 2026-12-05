import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const AUTH_KEY = 'kelasku_auth_user';
const CHAT_NAME_KEY = 'kelasku_chat_name';
const DRAFT_PREFIX = 'kelasku_draft_';

async function parseJsonSafe(res, fallbackMsg) {
  const text = await res.text();
  if (!text) {
    throw new Error(res.ok ? fallbackMsg : 'Server backend tidak merespons. Pastikan server (npm start) sedang berjalan.');
  }
  try {
    const data = JSON.parse(text);
    if (!res.ok) throw new Error(data.message || fallbackMsg);
    return data;
  } catch (err) {
    if (err instanceof SyntaxError) {
      throw new Error('Respons server tidak valid. Periksa koneksi server dan database.');
    }
    throw err;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem(AUTH_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState({});
  const [loadingData, setLoadingData] = useState(true);

  const [chatName, setChatNameState] = useState(() => {
    try {
      return sessionStorage.getItem(CHAT_NAME_KEY) || '';
    } catch {
      return '';
    }
  });

  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);

  const showToast = useCallback((pesan, tipe = 'info', durasi = 3000) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, pesan, tipe }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, durasi);
  }, []);

  const showDialog = useCallback((options) => {
    setDialog(options);
  }, []);

  const closeDialog = useCallback(() => {
    setDialog(null);
  }, []);

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Gagal memuat data server');
      const data = await res.json();
      setClasses(data.classes || []);
      setAssignments(data.assignments || []);
      setSubmissions(data.submissions || {});
    } catch (err) {
      console.error('[AppContext] bootstrap error:', err);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  // Sinkronisasi Real-Time (Socket.IO di lokal + polling ringan di Vercel Serverless)
  useEffect(() => {
    const isLocal = typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
    let socket = null;

    if (isLocal) {
      socket = io();
      socket.on('submission:updated', ({ tugasId, submission }) => {
        if (!tugasId || !submission) return;
        setSubmissions(prev => ({ ...prev, [tugasId]: submission }));
      });
      socket.on('assignment:created', (created) => {
        if (!created?.id) return;
        setAssignments(prev => (prev.some(a => a.id === created.id) ? prev : [...prev, created]));
      });
    }

    const syncInterval = setInterval(() => {
      if (!document.hidden) fetchBootstrap();
    }, isLocal ? 15000 : 4000);

    return () => {
      clearInterval(syncInterval);
      if (socket) socket.disconnect();
    };
  }, [fetchBootstrap]);

  const login = useCallback(async ({ role, identifier, password }) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, identifier, password })
    });
    const data = await parseJsonSafe(res, 'Gagal masuk. Periksa kembali data Anda.');
    setUser(data.user);
    setChatNameState('');
    try {
      sessionStorage.setItem(AUTH_KEY, JSON.stringify(data.user));
      sessionStorage.removeItem(CHAT_NAME_KEY);
      // Bersihkan sisa key lama di localStorage agar tidak bentrok
      localStorage.removeItem(AUTH_KEY);
      localStorage.removeItem(CHAT_NAME_KEY);
    } catch {
      // ignore storage errors
    }
    return data.user;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setChatNameState('');
    try {
      sessionStorage.removeItem(AUTH_KEY);
      sessionStorage.removeItem(CHAT_NAME_KEY);
      localStorage.removeItem(AUTH_KEY);
      localStorage.removeItem(CHAT_NAME_KEY);
    } catch {
      // ignore
    }
  }, []);

  const setChatName = useCallback((nama) => {
    setChatNameState(nama);
    try {
      sessionStorage.setItem(CHAT_NAME_KEY, nama);
    } catch {
      // ignore
    }
  }, []);

  const getStatus = useCallback((assignment) => {
    const sub = submissions[assignment.id];
    if (!sub) return 'belum';
    return sub.status || 'terkirim';
  }, [submissions]);

  const saveSubmission = useCallback(async (tugasId, payload) => {
    const formData = new FormData();
    formData.append('nama', payload.nama || '');
    formData.append('npm', payload.npm || '');
    formData.append('jawaban', payload.jawaban || '');
    formData.append('waktuKirim', payload.waktuKirim || new Date().toISOString());
    formData.append('status', payload.status || 'terkirim');
    if (payload.file) {
      formData.append('berkas', payload.file);
    }

    const res = await fetch(`/api/submissions/${encodeURIComponent(tugasId)}`, {
      method: 'POST',
      body: formData
    });
    const saved = await parseJsonSafe(res, 'Gagal menyimpan pengumpulan tugas.');
    setSubmissions(prev => ({ ...prev, [tugasId]: saved }));
    return saved;
  }, []);

  const createAssignment = useCallback(async (payload) => {
    const res = await fetch('/api/assignments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const created = await parseJsonSafe(res, 'Gagal membuat tugas baru.');
    setAssignments(prev => [...prev, created]);
    return created;
  }, []);

  const gradeSubmission = useCallback(async (tugasId, { nilai, catatanGuru }) => {
    const res = await fetch(`/api/submissions/${encodeURIComponent(tugasId)}/grade`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nilai, catatanGuru })
    });
    const updated = await parseJsonSafe(res, 'Gagal menyimpan nilai.');
    setSubmissions(prev => ({ ...prev, [tugasId]: updated }));
    return updated;
  }, []);

  const resetDemo = useCallback(async () => {
    const res = await fetch('/api/reset', { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      setAssignments(data.assignments || []);
      setSubmissions(data.submissions || {});
    }
  }, []);

  const getDraft = useCallback((tugasId) => {
    try {
      const raw = sessionStorage.getItem(DRAFT_PREFIX + tugasId);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }, []);

  const saveDraft = useCallback((tugasId, patch) => {
    try {
      const current = getDraft(tugasId);
      sessionStorage.setItem(DRAFT_PREFIX + tugasId, JSON.stringify({ ...current, ...patch }));
    } catch {
      // ignore
    }
  }, [getDraft]);

  const clearDraft = useCallback((tugasId) => {
    try {
      sessionStorage.removeItem(DRAFT_PREFIX + tugasId);
    } catch {
      // ignore
    }
  }, []);

  const scopedClassId = user?.role === 'guru' ? (user.assignedClassId || 'imk') : null;
  const scopedClasses = scopedClassId ? classes.filter(c => c.id === scopedClassId) : classes;
  const scopedAssignments = scopedClassId ? assignments.filter(a => a.kelasId === scopedClassId) : assignments;

  const value = {
    user,
    classes: scopedClasses,
    assignments: scopedAssignments,
    submissions,
    loadingData,
    chatName,
    toasts,
    dialog,
    login,
    logout,
    setChatName,
    getStatus,
    saveSubmission,
    createAssignment,
    gradeSubmission,
    resetDemo,
    getDraft,
    saveDraft,
    clearDraft,
    showToast,
    showDialog,
    closeDialog
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider');
  return ctx;
}
