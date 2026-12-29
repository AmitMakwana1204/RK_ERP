import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Phone,
  Calendar,
  Clock,
  MapPin,
  Music,
  Volume2,
  Zap,
  IndianRupee,
  FileText,
  Check
} from 'lucide-react';

const SERVICES = [
  { id: 'DJ', label: 'DJ', icon: Music },
  { id: 'Sound', label: 'Sound', icon: Volume2 },
  { id: 'Lighting', label: 'Lighting', icon: Zap }
];

export default function OrderFormModal({ initialData, onClose, onSave }) {
  const [formData, setFormData] = useState({
    clientName: '',
    mobile: '',
    eventDate: new Date().toISOString().split('T')[0],
    shift: 'Night',
    venue: '',
    services: ['DJ', 'Sound'],
    totalAmount: '',
    advanceAmount: '',
    notes: '',
    status: 'Booked'
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        totalAmount: initialData.totalAmount ?? '',
        advanceAmount: initialData.advanceAmount ?? ''
      });
    }
  }, [initialData]);

  const toggleService = (service) => {
    setFormData((prev) => {
      const exists = prev.services.includes(service);
      return {
        ...prev,
        services: exists
          ? prev.services.filter((s) => s !== service)
          : [...prev.services, service]
      };
    });
  };

  const total = Number(formData.totalAmount) || 0;
  const advance = Number(formData.advanceAmount) || 0;
  const remaining = Math.max(0, total - advance);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      totalAmount: total,
      advanceAmount: advance
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box pro-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="pro-modal-header">
          <div>
            <h3>{initialData ? 'Order Edit Karo' : 'Navu Order Booking'}</h3>
            <p className="pro-modal-sub">
              {initialData ? 'Order ni details update karo' : 'DJ, Sound & Lighting booking details'}
            </p>
          </div>
          <button className="pro-close-btn" onClick={onClose} type="button">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="pro-form">
          {/* Client Name */}
          <div className="pro-field">
            <label>Client nu Naam *</label>
            <div className="input-with-icon">
              <User size={16} className="field-icon" />
              <input
                type="text"
                placeholder="Example: Ramesh Patel"
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Mobile */}
          <div className="pro-field">
            <label>Mobile Number *</label>
            <div className="input-with-icon">
              <Phone size={16} className="field-icon" />
              <input
                type="tel"
                inputMode="numeric"
                placeholder="98765 43210"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Date & Shift Row */}
          <div className="pro-row">
            <div className="pro-field">
              <label>Event Date *</label>
              <div className="input-with-icon">
                <Calendar size={16} className="field-icon" />
                <input
                  type="date"
                  value={formData.eventDate}
                  onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="pro-field">
              <label>Shift</label>
              <div className="input-with-icon">
                <Clock size={16} className="field-icon" />
                <select
                  value={formData.shift}
                  onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
                >
                  <option value="Morning">Morning</option>
                  <option value="Night">Night</option>
                  <option value="Full Day">Full Day</option>
                </select>
              </div>
            </div>
          </div>

          {/* Venue */}
          <div className="pro-field">
            <label>Venue / Sthal *</label>
            <div className="input-with-icon">
              <MapPin size={16} className="field-icon" />
              <input
                type="text"
                placeholder="Gaam, Society ke Party Plot"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Services Multi-Select */}
          <div className="pro-field">
            <label>Services (Select Karo)</label>
            <div className="pro-service-grid">
              {SERVICES.map(({ id, label, icon: Icon }) => {
                const active = formData.services.includes(id);
                return (
                  <button
                    type="button"
                    key={id}
                    className={`pro-service-btn ${active ? 'active' : ''}`}
                    onClick={() => toggleService(id)}
                  >
                    <Icon size={16} />
                    <span>{label}</span>
                    {active && <Check size={14} className="srv-check" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Box */}
          <div className="pro-payment-box">
            <div className="pro-row">
              <div className="pro-field" style={{ marginBottom: 0 }}>
                <label>Total Amount (₹) *</label>
                <div className="input-with-icon">
                  <IndianRupee size={15} className="field-icon" />
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="0"
                    value={formData.totalAmount}
                    onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="pro-field" style={{ marginBottom: 0 }}>
                <label>Advance (₹)</label>
                <div className="input-with-icon">
                  <IndianRupee size={15} className="field-icon" />
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="0"
                    value={formData.advanceAmount}
                    onChange={(e) => setFormData({ ...formData, advanceAmount: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="pro-balance-bar">
              <span>Baki Rakam (Due)</span>
              <strong>₹{remaining.toLocaleString('en-IN')}</strong>
            </div>
          </div>

          {/* Status */}
          <div className="pro-field">
            <label>Order Status</label>
            <div className="pro-status-row">
              {['Booked', 'Completed', 'Cancelled'].map((st) => (
                <button
                  type="button"
                  key={st}
                  className={`pro-status-pill ${formData.status === st ? `active-${st}` : ''}`}
                  onClick={() => setFormData({ ...formData, status: st })}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="pro-field">
            <label>Notes (Optional)</label>
            <div className="input-with-icon textarea-wrap">
              <FileText size={16} className="field-icon" style={{ top: '12px' }} />
              <textarea
                rows="2"
                placeholder="Extra light, bass ke timing ni note..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pro-form-actions">
            <button type="button" className="pro-btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="pro-btn-submit">
              {initialData ? 'Update Order' : 'Save Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}