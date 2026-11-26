import React, { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import { formatJam } from '../utils/format';

const isLocalhost = typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);

export default function ChatTab({ kelasId }) {
  const { user, chatName, showToast } = useApp();
  const namaChat = chatName || user?.nama || 'Adib Ilman';

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [connState, setConnState] = useState('connecting');
  const [showStatus, setShowStatus] = useState(true);
  const [typingUser, setTypingUser] = useState('');
  const [hasNewUnread, setHasNewUnread] = useState(false);

  const socketRef = useRef(null);
  const listRef = useRef(null);
  const typingTimerRef = useRef(null);
  const statusTimerRef = useRef(null);
  const userScrolledUpRef = useRef(false);

  const fetchChatHistory = useCallback(async (isInitial = false) => {
    try {
      const res = await fetch(`/api/chat/${encodeURIComponent(kelasId)}`);
      if (!res.ok) throw new Error('Gagal memuat percakapan');
      const data = await res.json();
      setMessages(prev => {
        if (
          !isInitial &&
          userScrolledUpRef.current &&
          data.length > prev.length &&
          data[data.length - 1]?.nama !== namaChat
        ) {
          setHasNewUnread(true);
        }
        return data;
      });
      if (isInitial) {
        setConnState('connected');
        clearTimeout(statusTimerRef.current);
        statusTimerRef.current = setTimeout(() => setShowStatus(false), 1500);
      }
    } catch {
      if (isInitial) {
        setConnState('disconnected');
        setShowStatus(true);
      }
    }
  }, [kelasId, namaChat]);

  useEffect(() => {
    userScrolledUpRef.current = false;
    setHasNewUnread(false);
    setConnState('connecting');
    setShowStatus(true);

    // Muat riwayat awal dari REST API (bekerja instan baik di Vercel maupun lokal)
    fetchChatHistory(true);

    // Di lingkungan lokal, aktifkan juga Socket.IO untuk push instan & indikator mengetik
    let socket = null;
    if (isLocalhost) {
      socket = io();
      socketRef.current = socket;

      socket.on('connect', () => {
        setConnState('connected');
        socket.emit('join', { kelasId, nama: namaChat });
      });

      socket.on('chat:message', (msg) => {
        setMessages(prev => (prev.some(m => m.id === msg.id) ? prev : [...prev, msg]));
        if (userScrolledUpRef.current && msg.nama !== namaChat) {
          setHasNewUnread(true);
        }
      });

      socket.on('chat:typing', ({ nama }) => {
        if (nama === namaChat) return;
        setTypingUser(`${nama} sedang mengetik...`);
        clearTimeout(typingTimerRef.current);
        typingTimerRef.current = setTimeout(() => setTypingUser(''), 3000);
      });
    }

    // Polling ringan (2.5 detik di Vercel/cloud, 8 detik fallback lokal) agar selalu real-time
    const pollMs = isLocalhost ? 8000 : 2500;
    const pollTimer = setInterval(() => {
      if (!document.hidden) fetchChatHistory(false);
    }, pollMs);

    return () => {
      clearInterval(pollTimer);
      clearTimeout(typingTimerRef.current);
      clearTimeout(statusTimerRef.current);
      if (socket) socket.disconnect();
    };
  }, [kelasId, namaChat, fetchChatHistory]);

  useEffect(() => {
    if (listRef.current && !userScrolledUpRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    userScrolledUpRef.current = !atBottom;
    if (atBottom) setHasNewUnread(false);
  };

  const scrollToLatest = () => {
    userScrolledUpRef.current = false;
    setHasNewUnread(false);
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  };

  const sendMessage = async () => {
    const teks = input.trim();
    if (!teks || teks.length > 300 || sending) return;
    setSending(true);
    setInput('');
    try {
      const res = await fetch(`/api/chat/${encodeURIComponent(kelasId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama: namaChat, teks })
      });
      if (!res.ok) throw new Error('Gagal mengirim pesan');
      const created = await res.json();
      setMessages(prev => (prev.some(m => m.id === created.id) ? prev : [...prev, created]));
      userScrolledUpRef.current = false;
    } catch (err) {
      setInput(teks);
      showToast(err.message || 'Gagal mengirim pesan.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="glass-panel chat-wrapper">
      {showStatus && (
        <div className={`chat-status ${connState}`} role="status" aria-live="polite">
          <Icon name={connState === 'connected' ? 'checkCircle' : connState === 'disconnected' ? 'wifiOff' : 'wifi'} size={14} />
          <span>
            {connState === 'connected'
              ? 'Tersambung'
              : connState === 'disconnected'
                ? 'Terputus. Mencoba lagi...'
                : 'Menyambungkan...'}
          </span>
        </div>
      )}

      <div className="chat-messages" ref={listRef} onScroll={handleScroll} role="log" aria-live="polite" aria-label="Pesan percakapan">
        {messages.map(msg => {
          const isSaya = msg.nama === namaChat;
          return (
            <div key={msg.id} className={`chat-bubble ${isSaya ? 'saya' : 'orang-lain'}`}>
              {!isSaya && <div className="bubble-nama">{msg.nama}</div>}
              <div className="bubble-isi">{msg.teks}</div>
              <div className="bubble-waktu">{formatJam(msg.waktu)}</div>
            </div>
          );
        })}
      </div>

      {hasNewUnread && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '0 12px 6px' }}>
          <button
            type="button"
            onClick={scrollToLatest}
            className="teams-cal-btn new-btn"
            style={{ minHeight: 32, borderRadius: 999 }}
          >
            <span>Pesan baru</span>
            <Icon name="chevronDown" size={14} />
          </button>
        </div>
      )}

      <div className="typing-indicator" aria-live="polite">{typingUser}</div>

      <div className="chat-input-area">
        <input
          type="text"
          className="chat-input"
          placeholder="Ketik pesan..."
          maxLength={300}
          aria-label="Ketik pesan"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (e.target.value.trim() && socketRef.current?.connected) {
              socketRef.current.emit('chat:typing', { kelasId, nama: namaChat });
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && input.trim()) sendMessage();
          }}
        />
        <button
          type="button"
          className="chat-send-btn"
          disabled={!input.trim() || input.trim().length > 300 || sending}
          onClick={sendMessage}
          aria-label="Kirim pesan"
        >
          <Icon name="send" size={18} />
        </button>
      </div>
    </div>
  );
}
