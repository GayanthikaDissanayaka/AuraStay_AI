import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from "../firebase/firebase";
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  getDoc, 
  doc, 
  orderBy, 
  limit,
  Timestamp,
  onSnapshot
} from "firebase/firestore";
import './Frontdeskdas.css';

// ---- Sample seed data (swap for real API/Firestore data later) ----
const initialReservations = [
  { id: 1, guest: 'John Miller', room: '201', status: 'Confirmed', checkIn: '2026-07-25', checkOut: '2026-07-28' },
  { id: 2, guest: 'Emma Watson', room: '305', status: 'Checked In', checkIn: '2026-07-24', checkOut: '2026-07-27' },
  { id: 3, guest: 'David Lee', room: '104', status: 'Pending', checkIn: '2026-07-26', checkOut: '2026-07-29' },
  { id: 4, guest: 'Sarah Chen', room: '212', status: 'Confirmed', checkIn: '2026-07-25', checkOut: '2026-07-30' },
];

const initialRooms = [
  { number: '101', status: 'available' },
  { number: '102', status: 'occupied' },
  { number: '103', status: 'cleaning' },
  { number: '104', status: 'maintenance' },
  { number: '105', status: 'available' },
  { number: '106', status: 'occupied' },
  { number: '107', status: 'available' },
  { number: '108', status: 'cleaning' },
];

const initialGuests = [
  { id: 1, name: 'John Miller', email: 'john.miller@example.com', phone: '555-0101', room: '201' },
  { id: 2, name: 'Emma Watson', email: 'emma.watson@example.com', phone: '555-0102', room: '305' },
  { id: 3, name: 'David Lee', email: 'david.lee@example.com', phone: '555-0103', room: '104' },
];

const initialRequests = [
  { id: 1, text: 'Extra Towels', room: '205', resolved: false },
  { id: 2, text: 'Airport Pickup', room: '301', resolved: false },
  { id: 3, text: 'Late Checkout', room: '110', resolved: false },
];

const initialPayments = [
  { id: 1, guest: 'John Miller', room: '201', amount: 450, status: 'Paid' },
  { id: 2, guest: 'Emma Watson', room: '305', amount: 620, status: 'Pending' },
  { id: 3, guest: 'David Lee', room: '104', amount: 310, status: 'Paid' },
];

const initialNotifications = [
  { id: 1, text: 'New reservation from Sarah Chen', time: '10 min ago' },
  { id: 2, text: 'Room 104 marked for maintenance', time: '1 hr ago' },
  { id: 3, text: 'Payment received from John Miller', time: '2 hr ago' },
];

const navItems = [
  { key: 'dashboard', icon: '🏠', label: 'Dashboard' },
  { key: 'reservations', icon: '📅', label: 'Reservations' },
  { key: 'checkin', icon: '🛎️', label: 'Check-In' },
  { key: 'checkout', icon: '🚪', label: 'Check-Out' },
  { key: 'rooms', icon: '🏨', label: 'Room Status' },
  { key: 'guests', icon: '👥', label: 'Guests' },
  { key: 'requests', icon: '📝', label: 'Guest Requests' },
  { key: 'payments', icon: '💳', label: 'Payments' },
  { key: 'notifications', icon: '🔔', label: 'Notifications' },
  { key: 'reports', icon: '📊', label: 'Reports' },
];

const statusMeta = {
  available: { label: 'Available', dot: 'dot-green' },
  occupied: { label: 'Occupied', dot: 'dot-blue' },
  cleaning: { label: 'Cleaning', dot: 'dot-yellow' },
  maintenance: { label: 'Maintenance', dot: 'dot-red' },
};

const reservationStatusClass = {
  Confirmed: 'badge-blue',
  'Checked In': 'badge-green',
  Pending: 'badge-yellow',
};

const roomCycle = ['available', 'occupied', 'cleaning', 'maintenance'];

const Frontdeskdas = () => {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);

  const [reservations, setReservations] = useState(initialReservations);
  const [rooms, setRooms] = useState(initialRooms);
  const [guests, setGuests] = useState(initialGuests);
  const [requests, setRequests] = useState(initialRequests);
  const [payments] = useState(initialPayments);
  const [notifications, setNotifications] = useState(initialNotifications);

  const [newReservation, setNewReservation] = useState({ guest: '', room: '', checkIn: '', checkOut: '' });
  const [checkInRoom, setCheckInRoom] = useState('');
  const [checkOutRoom, setCheckOutRoom] = useState('');
  const [newGuest, setNewGuest] = useState({ name: '', email: '', phone: '', room: '' });
  const [newRequest, setNewRequest] = useState({ text: '', room: '' });

  const userEmail = localStorage.getItem('userEmail') || 'frontdesk@hotel.com';

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    localStorage.removeItem('user');
    navigate('/', { replace: true });
  };

  // ---- Handlers ----
  const addReservation = (e) => {
    e.preventDefault();
    if (!newReservation.guest || !newReservation.room) return;
    setReservations([
      ...reservations,
      { id: Date.now(), status: 'Pending', ...newReservation },
    ]);
    setNewReservation({ guest: '', room: '', checkIn: '', checkOut: '' });
  };

  const handleCheckIn = (e) => {
    e.preventDefault();
    if (!checkInRoom) return;
    setReservations((prev) =>
      prev.map((r) => (r.room === checkInRoom ? { ...r, status: 'Checked In' } : r))
    );
    setRooms((prev) =>
      prev.map((r) => (r.number === checkInRoom ? { ...r, status: 'occupied' } : r))
    );
    setCheckInRoom('');
  };

  const handleCheckOut = (e) => {
    e.preventDefault();
    if (!checkOutRoom) return;
    setReservations((prev) => prev.filter((r) => r.room !== checkOutRoom));
    setRooms((prev) =>
      prev.map((r) => (r.number === checkOutRoom ? { ...r, status: 'cleaning' } : r))
    );
    setCheckOutRoom('');
  };

  const cycleRoomStatus = (roomNumber) => {
    setRooms((prev) =>
      prev.map((r) => {
        if (r.number !== roomNumber) return r;
        const nextIndex = (roomCycle.indexOf(r.status) + 1) % roomCycle.length;
        return { ...r, status: roomCycle[nextIndex] };
      })
    );
  };

  const addGuest = (e) => {
    e.preventDefault();
    if (!newGuest.name) return;
    setGuests([...guests, { id: Date.now(), ...newGuest }]);
    setNewGuest({ name: '', email: '', phone: '', room: '' });
  };

  const addRequest = (e) => {
    e.preventDefault();
    if (!newRequest.text) return;
    setRequests([...requests, { id: Date.now(), resolved: false, ...newRequest }]);
    setNewRequest({ text: '', room: '' });
  };

  const toggleRequest = (id) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, resolved: !r.resolved } : r))
    );
  };

  const clearNotifications = () => setNotifications([]);

  // ---- Derived stats for Dashboard / Reports ----
  const checkinsToday = reservations.filter((r) => r.status !== 'Checked In').length;
  const checkoutsToday = 8; // placeholder metric, wire to real data later
  const availableRooms = rooms.filter((r) => r.status === 'available').length;
  const occupancyRate = Math.round(
    (rooms.filter((r) => r.status === 'occupied').length / rooms.length) * 100
  );

  return (
    <div className="fd-shell">
      {/* Top bar */}
      <header className="fd-topbar">
        <div className="fd-topbar-left">
          <span className="fd-logo">H</span>
          <span className="fd-title">Front Desk Dashboard</span>
        </div>
        <div className="fd-topbar-right">
          {/* --- NEW: Back button --- */}
          <button
            className="fd-icon-btn"
            onClick={() => navigate(-1)}
            title="Go back"
            aria-label="Go back"
          >
            ⬅️
          </button>

          {/* Notification button */}
          <button
            className="fd-icon-btn"
            aria-label="Notifications"
            onClick={() => setActiveView('notifications')}
          >
            🔔
            {notifications.length > 0 && <span className="fd-badge-dot" />}
          </button>

          {/* --- NEW: Logout button --- */}
          <button
            className="fd-icon-btn"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
          >
            🚪
          </button>

          {/* Profile dropdown */}
          <div className="fd-profile" onClick={() => setMenuOpen((o) => !o)}>
            <span className="fd-avatar">FD</span>
            <span className="fd-profile-email">{userEmail}</span>
            {menuOpen && (
              <div className="fd-profile-menu">
                <button onClick={handleLogout}>Log out</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="fd-body">
        {/* Sidebar */}
        <aside className="fd-sidebar">
          <nav className="fd-nav">
            {navItems.map((item) => (
              <button
                key={item.key}
                className={`fd-nav-item ${activeView === item.key ? 'is-active' : ''}`}
                onClick={() => setActiveView(item.key)}
              >
                <span className="fd-nav-icon">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main content — swaps based on activeView, no page navigation */}
        <main className="fd-main">

          {activeView === 'dashboard' && (
            <>
              <h2 className="fd-section-title">Today's Overview</h2>
              <div className="fd-kpi-grid">
                <div className="fd-kpi-card">
                  <span className="fd-kpi-icon">🛎️</span>
                  <div>
                    <p className="fd-kpi-value">{checkinsToday}</p>
                    <p className="fd-kpi-label">Today's Check-ins</p>
                  </div>
                </div>
                <div className="fd-kpi-card">
                  <span className="fd-kpi-icon">🚪</span>
                  <div>
                    <p className="fd-kpi-value">{checkoutsToday}</p>
                    <p className="fd-kpi-label">Today's Check-outs</p>
                  </div>
                </div>
                <div className="fd-kpi-card">
                  <span className="fd-kpi-icon">🏨</span>
                  <div>
                    <p className="fd-kpi-value">{availableRooms}</p>
                    <p className="fd-kpi-label">Available Rooms</p>
                  </div>
                </div>
                <div className="fd-kpi-card">
                  <span className="fd-kpi-icon">📊</span>
                  <div>
                    <p className="fd-kpi-value">{occupancyRate}%</p>
                    <p className="fd-kpi-label">Occupancy Rate</p>
                  </div>
                </div>
              </div>

              <div className="fd-two-col">
                <section className="fd-panel">
                  <h3 className="fd-panel-title">Recent Reservations</h3>
                  <table className="fd-table">
                    <thead>
                      <tr><th>Guest</th><th>Room</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {reservations.slice(0, 5).map((r) => (
                        <tr key={r.id}>
                          <td>{r.guest}</td>
                          <td>{r.room}</td>
                          <td>
                            <span className={`fd-badge ${reservationStatusClass[r.status] || 'badge-yellow'}`}>
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>

                <section className="fd-panel">
                  <h3 className="fd-panel-title">Room Status</h3>
                  <div className="fd-room-grid">
                    {rooms.map((room) => (
                      <div className="fd-room-chip" key={room.number}>
                        <span className={`fd-dot ${statusMeta[room.status].dot}`} />
                        <span>{room.number}</span>
                      </div>
                    ))}
                  </div>
                  <div className="fd-legend">
                    {Object.entries(statusMeta).map(([key, meta]) => (
                      <span className="fd-legend-item" key={key}>
                        <span className={`fd-dot ${meta.dot}`} /> {meta.label}
                      </span>
                    ))}
                  </div>
                </section>
              </div>

              <section className="fd-panel">
                <h3 className="fd-panel-title">Today's Guest Requests</h3>
                <ul className="fd-request-list">
                  {requests.filter((r) => !r.resolved).map((req) => (
                    <li key={req.id}>
                      <span className="fd-request-dot" />
                      {req.text} <span className="fd-request-room">Room {req.room}</span>
                    </li>
                  ))}
                  {requests.filter((r) => !r.resolved).length === 0 && (
                    <p className="fd-placeholder">No open requests.</p>
                  )}
                </ul>
              </section>
            </>
          )}

          {activeView === 'reservations' && (
            <>
              <h2 className="fd-section-title">Reservations</h2>
              <section className="fd-panel">
                <h3 className="fd-panel-title">Add Reservation</h3>
                <form className="fd-form" onSubmit={addReservation}>
                  <input placeholder="Guest name" value={newReservation.guest}
                    onChange={(e) => setNewReservation({ ...newReservation, guest: e.target.value })} />
                  <input placeholder="Room number" value={newReservation.room}
                    onChange={(e) => setNewReservation({ ...newReservation, room: e.target.value })} />
                  <input type="date" value={newReservation.checkIn}
                    onChange={(e) => setNewReservation({ ...newReservation, checkIn: e.target.value })} />
                  <input type="date" value={newReservation.checkOut}
                    onChange={(e) => setNewReservation({ ...newReservation, checkOut: e.target.value })} />
                  <button type="submit" className="fd-btn">Add</button>
                </form>
              </section>

              <section className="fd-panel">
                <h3 className="fd-panel-title">All Reservations</h3>
                <table className="fd-table">
                  <thead>
                    <tr><th>Guest</th><th>Room</th><th>Check-in</th><th>Check-out</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {reservations.map((r) => (
                      <tr key={r.id}>
                        <td>{r.guest}</td>
                        <td>{r.room}</td>
                        <td>{r.checkIn || '—'}</td>
                        <td>{r.checkOut || '—'}</td>
                        <td>
                          <span className={`fd-badge ${reservationStatusClass[r.status] || 'badge-yellow'}`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}

          {activeView === 'checkin' && (
            <>
              <h2 className="fd-section-title">Check-In</h2>
              <section className="fd-panel">
                <h3 className="fd-panel-title">Check in a guest by room number</h3>
                <form className="fd-form" onSubmit={handleCheckIn}>
                  <input
                    placeholder="Room number (e.g. 201)"
                    value={checkInRoom}
                    onChange={(e) => setCheckInRoom(e.target.value)}
                  />
                  <button type="submit" className="fd-btn">Check In</button>
                </form>
                <p className="fd-placeholder">
                  Marks the matching reservation as "Checked In" and the room as Occupied.
                </p>
              </section>
            </>
          )}

          {activeView === 'checkout' && (
            <>
              <h2 className="fd-section-title">Check-Out</h2>
              <section className="fd-panel">
                <h3 className="fd-panel-title">Check out a guest by room number</h3>
                <form className="fd-form" onSubmit={handleCheckOut}>
                  <input
                    placeholder="Room number (e.g. 201)"
                    value={checkOutRoom}
                    onChange={(e) => setCheckOutRoom(e.target.value)}
                  />
                  <button type="submit" className="fd-btn">Check Out</button>
                </form>
                <p className="fd-placeholder">
                  Removes the reservation and marks the room as needing Cleaning.
                </p>
              </section>
            </>
          )}

          {activeView === 'rooms' && (
            <>
              <h2 className="fd-section-title">Room Status</h2>
              <section className="fd-panel">
                <h3 className="fd-panel-title">Click a room to cycle its status</h3>
                <div className="fd-room-grid fd-room-grid-lg">
                  {rooms.map((room) => (
                    <button
                      className="fd-room-chip fd-room-chip-btn"
                      key={room.number}
                      onClick={() => cycleRoomStatus(room.number)}
                    >
                      <span className={`fd-dot ${statusMeta[room.status].dot}`} />
                      <span>{room.number}</span>
                    </button>
                  ))}
                </div>
                <div className="fd-legend">
                  {Object.entries(statusMeta).map(([key, meta]) => (
                    <span className="fd-legend-item" key={key}>
                      <span className={`fd-dot ${meta.dot}`} /> {meta.label}
                    </span>
                  ))}
                </div>
              </section>
            </>
          )}

          {activeView === 'guests' && (
            <>
              <h2 className="fd-section-title">Guests</h2>
              <section className="fd-panel">
                <h3 className="fd-panel-title">Add Guest</h3>
                <form className="fd-form" onSubmit={addGuest}>
                  <input placeholder="Full name" value={newGuest.name}
                    onChange={(e) => setNewGuest({ ...newGuest, name: e.target.value })} />
                  <input placeholder="Email" value={newGuest.email}
                    onChange={(e) => setNewGuest({ ...newGuest, email: e.target.value })} />
                  <input placeholder="Phone" value={newGuest.phone}
                    onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })} />
                  <input placeholder="Room" value={newGuest.room}
                    onChange={(e) => setNewGuest({ ...newGuest, room: e.target.value })} />
                  <button type="submit" className="fd-btn">Add Guest</button>
                </form>
              </section>

              <section className="fd-panel">
                <h3 className="fd-panel-title">Guest Directory</h3>
                <table className="fd-table">
                  <thead>
                    <tr><th>Name</th><th>Email</th><th>Phone</th><th>Room</th></tr>
                  </thead>
                  <tbody>
                    {guests.map((g) => (
                      <tr key={g.id}>
                        <td>{g.name}</td>
                        <td>{g.email || '—'}</td>
                        <td>{g.phone || '—'}</td>
                        <td>{g.room || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}

          {activeView === 'requests' && (
            <>
              <h2 className="fd-section-title">Guest Requests</h2>
              <section className="fd-panel">
                <h3 className="fd-panel-title">Log a request</h3>
                <form className="fd-form" onSubmit={addRequest}>
                  <input placeholder="Request (e.g. Extra Towels)" value={newRequest.text}
                    onChange={(e) => setNewRequest({ ...newRequest, text: e.target.value })} />
                  <input placeholder="Room" value={newRequest.room}
                    onChange={(e) => setNewRequest({ ...newRequest, room: e.target.value })} />
                  <button type="submit" className="fd-btn">Add Request</button>
                </form>
              </section>

              <section className="fd-panel">
                <h3 className="fd-panel-title">All Requests</h3>
                <ul className="fd-request-list">
                  {requests.map((req) => (
                    <li key={req.id} className={req.resolved ? 'fd-request-resolved' : ''}>
                      <span className="fd-request-dot" />
                      {req.text} <span className="fd-request-room">Room {req.room}</span>
                      <button className="fd-link-btn" onClick={() => toggleRequest(req.id)}>
                        {req.resolved ? 'Reopen' : 'Mark done'}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}

          {activeView === 'payments' && (
            <>
              <h2 className="fd-section-title">Payments</h2>
              <section className="fd-panel">
                <table className="fd-table">
                  <thead>
                    <tr><th>Guest</th><th>Room</th><th>Amount</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td>{p.guest}</td>
                        <td>{p.room}</td>
                        <td>${p.amount.toFixed(2)}</td>
                        <td>
                          <span className={`fd-badge ${p.status === 'Paid' ? 'badge-green' : 'badge-yellow'}`}>
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          )}

          {activeView === 'notifications' && (
            <>
              <h2 className="fd-section-title">Notifications</h2>
              <section className="fd-panel">
                {notifications.length > 0 && (
                  <button className="fd-btn fd-btn-secondary" onClick={clearNotifications}>
                    Clear all
                  </button>
                )}
                <ul className="fd-request-list" style={{ marginTop: 14 }}>
                  {notifications.map((n) => (
                    <li key={n.id}>
                      <span className="fd-request-dot" />
                      {n.text} <span className="fd-request-room">{n.time}</span>
                    </li>
                  ))}
                  {notifications.length === 0 && (
                    <p className="fd-placeholder">You're all caught up.</p>
                  )}
                </ul>
              </section>
            </>
          )}

          {activeView === 'reports' && (
            <>
              <h2 className="fd-section-title">Reports</h2>
              <div className="fd-kpi-grid">
                <div className="fd-kpi-card">
                  <span className="fd-kpi-icon">📅</span>
                  <div>
                    <p className="fd-kpi-value">{reservations.length}</p>
                    <p className="fd-kpi-label">Total Reservations</p>
                  </div>
                </div>
                <div className="fd-kpi-card">
                  <span className="fd-kpi-icon">👥</span>
                  <div>
                    <p className="fd-kpi-value">{guests.length}</p>
                    <p className="fd-kpi-label">Total Guests</p>
                  </div>
                </div>
                <div className="fd-kpi-card">
                  <span className="fd-kpi-icon">💳</span>
                  <div>
                    <p className="fd-kpi-value">
                      ${payments.reduce((sum, p) => sum + p.amount, 0).toFixed(0)}
                    </p>
                    <p className="fd-kpi-label">Total Revenue Logged</p>
                  </div>
                </div>
                <div className="fd-kpi-card">
                  <span className="fd-kpi-icon">📝</span>
                  <div>
                    <p className="fd-kpi-value">{requests.filter((r) => !r.resolved).length}</p>
                    <p className="fd-kpi-label">Open Requests</p>
                  </div>
                </div>
              </div>
              <section className="fd-panel">
                <p className="fd-placeholder">
                  This is a starter reports view built from in-memory data above. Connect it to
                  your real bookings/payments data source for accurate historical reporting.
                </p>
              </section>
            </>
          )}

        </main>
      </div>
    </div>
  );
};

export default Frontdeskdas;