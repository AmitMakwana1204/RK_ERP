import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  Lock,
  Unlock,
  Plus,
  Calendar,
  MapPin,
  Phone,
  Edit3,
  Trash2,
  Clock,
  Search,
  X,
  Music,
  Volume2,
  Zap,
  MessageCircle,
  Sparkles,
  FileText
} from 'lucide-react';
import AdminLoginModal from './components/AdminLoginModal';
import OrderFormModal from './components/OrderFormModal';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/orders';

const getServiceIcon = (srv) => {
  if (srv === 'DJ') return <Music size={12} />;
  if (srv === 'Sound') return <Volume2 size={12} />;
  if (srv === 'Lighting') return <Zap size={12} />;
  return null;
};

function App() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Admin Auth State
  const [adminPin, setAdminPin] = useState(() => sessionStorage.getItem('rk_admin_pin') || '');
  const [adminName, setAdminName] = useState(() => sessionStorage.getItem('rk_admin_name') || '');
  const isAdmin = Boolean(adminPin);

  // Modals
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_URL);
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleLoginSuccess = (pin, name) => {
    setAdminPin(pin);
    setAdminName(name);
    sessionStorage.setItem('rk_admin_pin', pin);
    sessionStorage.setItem('rk_admin_name', name);
  };

  const handleLogout = () => {
    setAdminPin('');
    setAdminName('');
    sessionStorage.removeItem('rk_admin_pin');
    sessionStorage.removeItem('rk_admin_name');
  };

  const handleSaveOrder = async (orderData) => {
    try {
      const headers = { 'x-admin-pin': adminPin };
      if (editingOrder) {
        await axios.put(`${API_URL}/${editingOrder._id}`, orderData, { headers });
      } else {
        await axios.post(API_URL, orderData, { headers });
      }
      setShowOrderModal(false);
      setEditingOrder(null);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving order');
    }
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm('Su tame aa order delete karva mango cho?')) return;
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: { 'x-admin-pin': adminPin }
      });
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete karvama error');
    }
  };

  // WhatsApp Message Helper
  const handleWhatsApp = (order) => {
    const due = (order.totalAmount || 0) - (order.advanceAmount || 0);
    const services = order.services?.join(', ') || 'DJ / Sound';
    const msg = `*DJ RK ON FIRE - Booking Details*%0A%0AClient: ${order.clientName}%0ADate: ${order.eventDate} (${order.shift})%0AVenue: ${order.venue}%0AServices: ${services}%0ATotal: ₹${order.totalAmount}%0AAdvance: ₹${order.advanceAmount}%0ABaki: ₹${due}%0AStatus: ${order.status}`;
    const phone = order.mobile.replace(/\D/g, '');
    const waNumber = phone.length === 10 ? `91${phone}` : phone;
    window.open(`https://wa.me/${waNumber}?text=${msg}`, '_blank');
  };

  // Summary Stats
  const totalOrders = orders.length;
  const bookedCount = orders.filter((o) => o.status === 'Booked').length;
  const totalDue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + ((o.totalAmount || 0) - (o.advanceAmount || 0)), 0);

  // Filters
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.mobile.includes(searchTerm);
    const matchesDate = selectedDate ? order.eventDate === selectedDate : true;
    const matchesStatus = statusFilter === 'All' ? true : order.status === statusFilter;
    return matchesSearch && matchesDate && matchesStatus;
  });

  // Selected date slot count
  const activeCountForDate = selectedDate
    ? orders.filter((o) => o.eventDate === selectedDate && o.status !== 'Cancelled').length
    : null;

  const hasFilters = searchTerm || selectedDate || statusFilter !== 'All';

  return (
    <div
      className="app-container"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(10, 12, 20, 0.72), rgba(10, 12, 20, 0.88)), url(${process.env.PUBLIC_URL}/dj-bg.jpg)`
      }}
    >
      {/* Glassmorphism Header */}
      <header className="app-header">
        <div className="brand-wrap">
          <div className="brand-title">
            <Sparkles size={16} /> DJ RK ON FIRE
          </div>
          <div className="brand-sub">DJ • Sound • Lighting Booking</div>
        </div>

        {isAdmin ? (
          <button className="admin-btn logged-in" onClick={handleLogout}>
            <Unlock size={14} /> {adminName}
          </button>
        ) : (
          <button className="admin-btn" onClick={() => setShowLoginModal(true)}>
            <Lock size={14} /> Admin
          </button>
        )}
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* Quick Stats Row */}
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Total Orders</span>
            <strong className="stat-value">{totalOrders}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Booked</span>
            <strong className="stat-value stat-blue">{bookedCount}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Baki</span>
            <strong className="stat-value stat-orange">
              ₹{totalDue.toLocaleString('en-IN')}
            </strong>
          </div>
        </div>

        {/* Search & Date Filter */}
        <div className="filter-bar">
          <div className="search-wrap">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="filter-input search-input"
              placeholder="Naam, venue ke number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button className="clear-icon-btn" onClick={() => setSearchTerm('')}>
                <X size={15} />
              </button>
            )}
          </div>

          <input
            type="date"
            className="filter-input date-input"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        {/* Status Filter Chips */}
        <div className="status-chips-row">
          {['All', 'Booked', 'Completed', 'Cancelled'].map((st) => (
            <button
              key={st}
              className={`status-chip ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
          {hasFilters && (
            <button
              className="status-chip clear-chip"
              onClick={() => {
                setSearchTerm('');
                setSelectedDate('');
                setStatusFilter('All');
              }}
            >
              <X size={13} /> Clear
            </button>
          )}
        </div>

        {/* Daily Slot Banner */}
        {selectedDate && (
          <div className="slot-banner">
            <span>
              <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
              <strong>{selectedDate}</strong>
            </span>
            <span className={`slot-pill ${activeCountForDate >= 3 ? 'full' : ''}`}>
              {activeCountForDate} / 3 Booked
            </span>
          </div>
        )}

        {/* Order List */}
        {loading ? (
          <div className="empty-state">Loading bookings...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-state">
            <Calendar size={32} color="#ff9d2e" style={{ marginBottom: '8px', opacity: 0.8 }} />
            <p>Koi booking malyu nathi.</p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const due = (order.totalAmount || 0) - (order.advanceAmount || 0);
            return (
              <div className="order-card" key={order._id}>
                <div className="card-header">
                  <div>
                    <div className="client-name">{order.clientName}</div>
                    <div className="card-meta">
                      <Calendar size={13} color="#ff9d2e" />
                      <span>{order.eventDate}</span>
                      <span className="dot">•</span>
                      <Clock size={13} color="#ff9d2e" />
                      <span>{order.shift}</span>
                    </div>
                  </div>
                  <span className={`status-badge status-${order.status}`}>
                    {order.status}
                  </span>
                </div>

                <div className="card-info-list">
                  <div className="card-row">
                    <MapPin size={15} color="#ff9d2e" />
                    <span>{order.venue}</span>
                  </div>
                  <div className="card-row">
                    <Phone size={15} color="#ff9d2e" />
                    <a href={`tel:${order.mobile}`} className="phone-link">
                      {order.mobile}
                    </a>
                  </div>
                  {order.notes && (
                    <div className="card-row note-row">
                      <FileText size={14} color="#94a3b8" />
                      <span>{order.notes}</span>
                    </div>
                  )}
                </div>

                {/* Services Tags */}
                <div className="tags-row">
                  {order.services?.map((srv) => (
                    <span className="service-tag" key={srv}>
                      {getServiceIcon(srv)} {srv}
                    </span>
                  ))}
                </div>

                {/* Payment Summary */}
                <div className="payment-grid">
                  <div>
                    <div className="pay-label">Total</div>
                    <div className="pay-val">
                      ₹{(order.totalAmount || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="pay-label">Advance</div>
                    <div className="pay-val pay-adv">
                      ₹{(order.advanceAmount || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="pay-label">Baki</div>
                    <div className="pay-val pay-due">
                      ₹{due.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Quick Contact Row */}
                <div className="quick-actions">
                  <a href={`tel:${order.mobile}`} className="action-btn btn-call">
                    <Phone size={14} /> Call
                  </a>
                  <button
                    className="action-btn btn-wa"
                    onClick={() => handleWhatsApp(order)}
                  >
                    <MessageCircle size={14} /> WhatsApp
                  </button>
                </div>

                {/* Edit / Delete (Khali 2 Admins j joi sake) */}
                {isAdmin && (
                  <div className="card-actions">
                    <button
                      className="action-btn btn-edit"
                      onClick={() => {
                        setEditingOrder(order);
                        setShowOrderModal(true);
                      }}
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      className="action-btn btn-delete"
                      onClick={() => handleDeleteOrder(order._id)}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </main>

      {/* Floating Add Button (Admin Only) */}
      {isAdmin && (
        <button
          className="fab-add"
          onClick={() => {
            setEditingOrder(null);
            setShowOrderModal(true);
          }}
        >
          <Plus size={20} /> Navu Order
        </button>
      )}

      {/* Admin Login Modal */}
      {showLoginModal && (
        <AdminLoginModal
          API_URL={API_URL}
          onClose={() => setShowLoginModal(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {/* Order Form Modal */}
      {showOrderModal && (
        <OrderFormModal
          initialData={editingOrder}
          onClose={() => {
            setShowOrderModal(false);
            setEditingOrder(null);
          }}
          onSave={handleSaveOrder}
        />
      )}
    </div>
  );
}

export default App;