import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icons';
import { formatJam } from '../utils/format';

export default function ChatTab({ kelasId }) {
  const { user, chatName } = useApp();
  const namaChat = chatName || user?.nama || 'Adib Ilman';

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [connState, setConnState] = useState('connecting');
  const [showStatus, setShowStatus] = useState(true);
  const [typingUser, setTypingUser] = useState('');
  const [hasNewUnread, setHasNewUnread] = useState(false);

  const socketRef = useRef(null);
  const listRef = useRef(null);
  const typingTimerRef = useRef(null);
  const statusTimerRef = useRef(null);
  const userScrolledUpRef = useRef(false);

  useEffect(() => {
    const socket = io();
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnState('connected');
      setShowStatus(true);
      socket.emit('join', { kelasId, nama: namaChat });
      clearTimeout(statusTimerRef.current);
      statusTimerRef.current = setTimeout(() => setShowStatus(false), 1800);
    });

    socket.on('disconnect', () => {
      setConnState('disconnected');
      setShowStatus(true);
    });

    socket.on('connect_error', () => {
      setConnState('disconnected');
      setShowStatus(true);
    });

    socket.on('chat:history', (history) => {
      setMessages(history || []);
      userScrolledUpRef.current = false;
      setHasNewUnread(false);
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

    return () => {
      clearTimeout(typingTimerRef.current);
      clearTimeout(statusTimerRef.current);
      socket.disconnect();
    };
  }, [kelasId, namaChat]);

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

  const sendMessage = () => {
    const teks = input.trim();
    if (!teks || teks.length > 300 || !socketRef.current) return;
    socketRef.current.emit('chat:send', { kelasId, nama: namaChat, teks });
    setInput('');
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
          disabled={!input.trim() || input.trim().length > 300}
          onClick={sendMessage}
          aria-label="Kirim pesan"
        >
          <Icon name="send" size={18} />
        </button>
      </div>
    </div>
  );
}
