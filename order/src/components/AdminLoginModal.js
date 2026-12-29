import React, { useState } from 'react';
import { X, Lock } from 'lucide-react';

export default function AdminLoginModal({ onClose, onLoginSuccess }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  function handleLogin(e) {
    e.preventDefault();
    setError('');

    // Temporary PINs (Backend ready thay pachi ahiya API connect karishu)
    if (pin === '1111') {
      onLoginSuccess(pin, 'Admin 1');
      onClose();
    } else if (pin === '2222') {
      onLoginSuccess(pin, 'Admin 2');
      onClose();
    } else {
      setError('Khoto PIN! 1111 ke 2222 nakho.');
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Lock size={18} color="#ff9d2e" /> Admin Login
          </h3>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>4-Digit PIN (Test: 1111 or 2222)</label>
            <input
              type="password"
              inputMode="numeric"
              className="form-control"
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              required
            />
          </div>

          {error && <p style={{ color: '#f87171', marginBottom: '10px' }}>{error}</p>}

          <button type="submit" className="btn-primary">
            Login Karo
          </button>
        </form>
      </div>
    </div>
  );
}