import React, { useState, useEffect } from "react";
import "./Housekeepingdash.css"; // your existing CSS (rename or keep as styles.css)

// Firebase imports – adjust the path to your firebase config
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
  onSnapshot,
} from "firebase/firestore";

// ─── Static data (replace with Firestore later) ───
const initialRooms = [
  { id: 101, status: "clean", type: "Standard" },
  { id: 102, status: "dirty", type: "Standard" },
  { id: 103, status: "cleaning", type: "Deluxe" },
  { id: 104, status: "clean", type: "Suite" },
  { id: 105, status: "out", type: "Standard" },
  { id: 106, status: "clean", type: "Deluxe" },
  { id: 107, status: "dirty", type: "Standard" },
  { id: 108, status: "cleaning", type: "Suite" },
  { id: 109, status: "clean", type: "Standard" },
  { id: 110, status: "clean", type: "Deluxe" },
  { id: 111, status: "dirty", type: "Standard" },
  { id: 112, status: "cleaning", type: "Standard" },
  { id: 201, status: "clean", type: "Deluxe" },
  { id: 202, status: "clean", type: "Standard" },
  { id: 203, status: "dirty", type: "Suite" },
  { id: 204, status: "clean", type: "Standard" },
  { id: 205, status: "cleaning", type: "Deluxe" },
  { id: 206, status: "clean", type: "Standard" },
  { id: 207, status: "dirty", type: "Standard" },
  { id: 208, status: "clean", type: "Deluxe" },
  { id: 301, status: "clean", type: "Suite" },
  { id: 302, status: "out", type: "Standard" },
  { id: 303, status: "clean", type: "Deluxe" },
  { id: 304, status: "dirty", type: "Standard" },
  { id: 305, status: "cleaning", type: "Standard" },
  { id: 306, status: "clean", type: "Deluxe" },
  { id: 307, status: "dirty", type: "Suite" },
  { id: 308, status: "clean", type: "Standard" },
  { id: 401, status: "clean", type: "Deluxe" },
  { id: 402, status: "clean", type: "Standard" },
  { id: 403, status: "dirty", type: "Standard" },
  { id: 404, status: "cleaning", type: "Suite" },
  { id: 405, status: "clean", type: "Deluxe" },
  { id: 406, status: "clean", type: "Standard" },
  { id: 407, status: "dirty", type: "Standard" },
  { id: 408, status: "clean", type: "Deluxe" },
  { id: 501, status: "out", type: "Standard" },
  { id: 502, status: "clean", type: "Suite" },
  { id: 503, status: "dirty", type: "Deluxe" },
  { id: 504, status: "clean", type: "Standard" },
  { id: 505, status: "cleaning", type: "Standard" },
  { id: 506, status: "clean", type: "Deluxe" },
  { id: 507, status: "clean", type: "Standard" },
  { id: 508, status: "dirty", type: "Suite" },
];

const initialSchedule = [
  { day: "Monday", shift: "07:00 – 15:00", staff: "Maria, John" },
  { day: "Tuesday", shift: "07:00 – 15:00", staff: "David, Sarah" },
  { day: "Wednesday", shift: "15:00 – 23:00", staff: "Elena, Mike" },
  { day: "Thursday", shift: "07:00 – 15:00", staff: "Maria, David" },
  { day: "Friday", shift: "15:00 – 23:00", staff: "Sarah, John" },
  { day: "Saturday", shift: "07:00 – 15:00", staff: "Elena, Mike" },
  { day: "Sunday", shift: "07:00 – 15:00", staff: "Maria, Sarah" },
];

const initialTasks = [
  { title: "Deep clean Room 307", priority: "high", done: false, due: "Today, 4pm" },
  { title: "Restock linens on floor 3", priority: "medium", done: false, due: "Today, 6pm" },
  { title: "Inspect fire extinguishers", priority: "high", done: false, due: "Tomorrow, 10am" },
  { title: "Vacuum hallway carpets", priority: "low", done: true, due: "Yesterday" },
  { title: "Clean windows in lobby", priority: "medium", done: false, due: "Tomorrow, 2pm" },
  { title: "Replace bulbs in Room 204", priority: "low", done: false, due: "Today, 3pm" },
  { title: "Prepare VIP suite for arrival", priority: "high", done: false, due: "Today, 1pm" },
];

const initialLaundry = [
  { name: "Sheets (Queen)", status: "completed", icon: "🛏️" },
  { name: "Towels (Bath)", status: "in-progress", icon: "🧺" },
  { name: "Pillowcases", status: "pending", icon: "🛏️" },
  { name: "Duvet covers", status: "completed", icon: "🧺" },
  { name: "Bathrobes", status: "in-progress", icon: "👘" },
  { name: "Table linens", status: "pending", icon: "🧺" },
  { name: "Pool towels", status: "completed", icon: "🏊" },
  { name: "Kitchen linens", status: "pending", icon: "🧺" },
];

const initialSupplies = [
  { name: "Bath towels", stock: 120, unit: "pcs", threshold: 80 },
  { name: "Hand soap", stock: 45, unit: "bottles", threshold: 30 },
  { name: "Toilet paper", stock: 280, unit: "rolls", threshold: 150 },
  { name: "Shampoo", stock: 32, unit: "bottles", threshold: 25 },
  { name: "Cleaning spray", stock: 18, unit: "bottles", threshold: 10 },
  { name: "Trash bags", stock: 60, unit: "rolls", threshold: 40 },
  { name: "Disinfectant wipes", stock: 9, unit: "packs", threshold: 10 },
  { name: "Laundry detergent", stock: 14, unit: "kg", threshold: 15 },
];

const initialLost = [
  { name: "Gold Watch", desc: "Found in Room 204, silver band", date: "2026-07-22", status: "Unclaimed" },
  { name: "Blue Scarf", desc: "Silk scarf in lobby area", date: "2026-07-21", status: "Returned" },
  { name: "Phone Charger", desc: "USB-C, found in Room 112", date: "2026-07-20", status: "Unclaimed" },
  { name: "Sunglasses", desc: "Ray-Ban, found by pool", date: "2026-07-19", status: "Returned" },
  { name: "Book - The Alchemist", desc: "Paperback, left in lounge", date: "2026-07-18", status: "Unclaimed" },
  { name: "Wallet", desc: "Brown leather, Room 307", date: "2026-07-17", status: "Returned" },
];

// ─── Helper functions ───
const getStatusLabel = (status) => {
  const map = { dirty: "Dirty", cleaning: "Cleaning", clean: "Clean", out: "Out of Service" };
  return map[status] || status;
};

const getStatusEmoji = (status) => {
  const map = { dirty: "🔴", cleaning: "🟡", clean: "🟢", out: "⚪" };
  return map[status] || "⚪";
};

// ─── Main Component ───
const Housekeepingdash = () => {
  // ── State ──
  const [activeSection, setActiveSection] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rooms, setRooms] = useState(initialRooms);
  const [schedule, setSchedule] = useState(initialSchedule);
  const [tasks, setTasks] = useState(initialTasks);
  const [laundry, setLaundry] = useState(initialLaundry);
  const [supplies, setSupplies] = useState(initialSupplies);
  const [lostItems, setLostItems] = useState(initialLost);
  const [currentDate, setCurrentDate] = useState("");
  const [greeting, setGreeting] = useState("Good Morning");

  // ── Computed stats ──
  const dirtyCount = rooms.filter((r) => r.status === "dirty").length;
  const cleaningCount = rooms.filter((r) => r.status === "cleaning").length;
  const cleanCount = rooms.filter((r) => r.status === "clean").length;
  const outCount = rooms.filter((r) => r.status === "out").length;

  // ── Effects ──
  useEffect(() => {
    // Set greeting based on time
    const h = new Date().getHours();
    if (h >= 12 && h < 17) setGreeting("Good Afternoon");
    else if (h >= 17) setGreeting("Good Evening");
    else setGreeting("Good Morning");

    // Set current date
    const now = new Date();
    const opts = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    setCurrentDate(now.toLocaleDateString("en-US", opts));

    // ─── Example: Firestore real-time listener for rooms ───
    // Uncomment when you're ready:
    /*
    const roomsRef = collection(db, 'rooms');
    const unsubscribe = onSnapshot(roomsRef, (snapshot) => {
      const fetched = [];
      snapshot.forEach((doc) => {
        fetched.push({ id: doc.id, ...doc.data() });
      });
      setRooms(fetched);
    });
    return () => unsubscribe();
    */
  }, []);

  // ── Handlers ──
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  const handleNavClick = (section) => {
    setActiveSection(section);
    closeSidebar();
  };

  const toggleTaskDone = (index) => {
    setTasks((prev) =>
      prev.map((task, i) => (i === index ? { ...task, done: !task.done } : task))
    );
  };

  const toggleSwitch = (index, group) => {
    // This is a dummy – you can manage settings state if needed
    // For now, just log or toggle a local state
    console.log(`Toggle switch ${index} in ${group}`);
  };

  // ── Render helpers ──
  const renderSection = () => {
    switch (activeSection) {
      case "dashboard":
        return <DashboardSection rooms={rooms} />;
      case "roomstatus":
        return <RoomStatusSection rooms={rooms} />;
      case "schedule":
        return <ScheduleSection schedule={schedule} />;
      case "tasks":
        return <TasksSection tasks={tasks} onToggle={toggleTaskDone} />;
      case "laundry":
        return <LaundrySection laundry={laundry} />;
      case "supplies":
        return <SuppliesSection supplies={supplies} />;
      case "lost":
        return <LostSection lostItems={lostItems} />;
      case "reports":
        return <ReportsSection />;
      case "settings":
        return <SettingsSection toggleSwitch={toggleSwitch} />;
      default:
        return null;
    }
  };

  return (
    <div className="housekeeping-dash">
      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && <div className="sidebar-overlay show" onClick={closeSidebar}></div>}

      {/* Sidebar toggle button (mobile) */}
      <button className="sidebar-toggle" onClick={toggleSidebar}>
        <i className="fas fa-bars"></i>
      </button>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="logo-icon"><i className="fas fa-broom"></i></div>
          <h1>House<span>Keep</span></h1>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-label">Main</div>
          {["dashboard", "roomstatus", "schedule", "tasks"].map((section) => (
            <a
              key={section}
              className={activeSection === section ? "active" : ""}
              onClick={() => handleNavClick(section)}
            >
              {section === "dashboard" && <i className="fas fa-home"></i>}
              {section === "roomstatus" && <i className="fas fa-door-open"></i>}
              {section === "schedule" && <i className="fas fa-calendar-alt"></i>}
              {section === "tasks" && <i className="fas fa-tasks"></i>}
              {section === "dashboard" && " Dashboard"}
              {section === "roomstatus" && " Room Status"}
              {section === "schedule" && " Cleaning Schedule"}
              {section === "tasks" && " Tasks"}
              {section === "tasks" && <span className="badge">4</span>}
            </a>
          ))}
          <div className="nav-label">Operations</div>
          {["laundry", "supplies", "lost"].map((section) => (
            <a
              key={section}
              className={activeSection === section ? "active" : ""}
              onClick={() => handleNavClick(section)}
            >
              {section === "laundry" && <i className="fas fa-tshirt"></i>}
              {section === "supplies" && <i className="fas fa-boxes"></i>}
              {section === "lost" && <i className="fas fa-search"></i>}
              {section === "laundry" && " Laundry"}
              {section === "supplies" && " Supplies"}
              {section === "lost" && " Lost & Found"}
            </a>
          ))}
          <div className="nav-label">Analytics</div>
          {["reports", "settings"].map((section) => (
            <a
              key={section}
              className={activeSection === section ? "active" : ""}
              onClick={() => handleNavClick(section)}
            >
              {section === "reports" && <i className="fas fa-chart-bar"></i>}
              {section === "settings" && <i className="fas fa-cog"></i>}
              {section === "reports" && " Reports"}
              {section === "settings" && " Settings"}
            </a>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="profile-row">
            <div className="avatar">JD</div>
            <div className="info">
              <div className="name">Jane Doe</div>
              <div className="role">Head of Housekeeping</div>
            </div>
            <i className="fas fa-chevron-down chevron"></i>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="main">
        {/* Top bar */}
        <header className="topbar">
          <div className="topbar-left">
            <h2>
              {greeting}, Team! <small>{activeSection === "dashboard" ? "☀️" : "📋"}</small>
            </h2>
            <div className="greeting-sub">
              {activeSection === "dashboard"
                ? "Here's what's happening with your housekeeping operations today."
                : activeSection === "roomstatus"
                ? "View and manage all room statuses at a glance."
                : activeSection === "schedule"
                ? "Weekly cleaning shifts and assignments."
                : activeSection === "tasks"
                ? "Track and complete daily housekeeping tasks."
                : activeSection === "laundry"
                ? "Monitor laundry items and their progress."
                : activeSection === "supplies"
                ? "Keep track of inventory levels and reorder points."
                : activeSection === "lost"
                ? "Log and manage lost & found items."
                : activeSection === "reports"
                ? "Performance metrics and analytics."
                : "Configure your dashboard preferences."}
            </div>
          </div>
          <div className="topbar-right">
            <div className="date-badge">
              <i className="far fa-calendar-alt"></i>
              <span>{currentDate}</span>
            </div>
            <button className="notif-btn" title="Notifications">
              <i className="far fa-bell"></i>
              <span className="dot"></span>
            </button>
          </div>
        </header>

        {/* Stats Cards */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="icon-box dirty"><i className="fas fa-times-circle"></i></div>
            <div className="info">
              <div className="number">{dirtyCount}</div>
              <div className="label">Dirty Rooms</div>
              <div className="sub">Need attention</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="icon-box cleaning"><i className="fas fa-spinner"></i></div>
            <div className="info">
              <div className="number">{cleaningCount}</div>
              <div className="label">Cleaning</div>
              <div className="sub">In progress</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="icon-box clean"><i className="fas fa-check-circle"></i></div>
            <div className="info">
              <div className="number">{cleanCount}</div>
              <div className="label">Clean Rooms</div>
              <div className="sub">Ready for guests</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="icon-box out"><i className="fas fa-ban"></i></div>
            <div className="info">
              <div className="number">{outCount}</div>
              <div className="label">Out of Service</div>
              <div className="sub">Maintenance</div>
            </div>
          </div>
        </section>

        {/* Dynamic Section Content */}
        <div className="section-content active">{renderSection()}</div>
      </main>
    </div>
  );
};

// ─── Section Components ───

const DashboardSection = ({ rooms }) => {
  // Show some recent activity (first 5 rooms)
  const recent = rooms.slice(0, 5);
  return (
    <div className="dash-grid">
      <div className="dash-card">
        <div className="card-title">
          <span>📊 Weekly Room Status</span>
          <span className="more">View all →</span>
        </div>
        <div className="chart-container">
          <div className="chart-bar" style={{ height: "82%" }}>
            82%<span className="bar-label">Mon</span>
          </div>
          <div className="chart-bar" style={{ height: "65%" }}>
            65%<span className="bar-label">Tue</span>
          </div>
          <div className="chart-bar" style={{ height: "90%" }}>
            90%<span className="bar-label">Wed</span>
          </div>
          <div className="chart-bar" style={{ height: "55%" }}>
            55%<span className="bar-label">Thu</span>
          </div>
          <div className="chart-bar" style={{ height: "78%" }}>
            78%<span className="bar-label">Fri</span>
          </div>
          <div className="chart-bar" style={{ height: "45%" }}>
            45%<span className="bar-label">Sat</span>
          </div>
          <div className="chart-bar" style={{ height: "30%" }}>
            30%<span className="bar-label">Sun</span>
          </div>
        </div>
      </div>
      <div className="dash-card">
        <div className="card-title">
          <span>🕒 Recent Activity</span>
          <span className="more">View all →</span>
        </div>
        <div className="room-status-list">
          {recent.map((room) => (
            <div className="room-status-item" key={room.id}>
              <div className="room">
                <span className={`dot ${room.status}`}></span> Room {room.id}
              </div>
              <div className="meta">
                <span className="tag">{getStatusLabel(room.status)}</span> Just now
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const RoomStatusSection = ({ rooms }) => (
  <>
    <div className="section-header">
      <h3><i className="fas fa-door-open"></i> Room Status Overview</h3>
      <div className="actions">
        <button><i className="fas fa-filter"></i> Filter</button>
        <button className="primary"><i className="fas fa-plus"></i> Add Room</button>
      </div>
    </div>
    <div className="room-grid">
      {rooms.map((room) => (
        <div className="room-card" key={room.id}>
          <div className="room-num">{room.id}</div>
          <div className={`room-status ${room.status}`}>
            {getStatusEmoji(room.status)} {getStatusLabel(room.status)}
          </div>
          <div className="room-type">{room.type}</div>
        </div>
      ))}
    </div>
  </>
);

const ScheduleSection = ({ schedule }) => (
  <>
    <div className="section-header">
      <h3><i className="fas fa-calendar-alt"></i> Cleaning Schedule</h3>
      <div className="actions">
        <button><i className="fas fa-chevron-left"></i> Week</button>
        <button className="primary"><i className="fas fa-plus"></i> Add Shift</button>
      </div>
    </div>
    <div className="schedule-grid">
      {schedule.map((s, idx) => (
        <div className="schedule-card" key={idx}>
          <div className="day">{s.day}</div>
          <div className="shift">🕒 {s.shift}</div>
          <div className="assign">👤 <span className="staff">{s.staff}</span></div>
        </div>
      ))}
    </div>
  </>
);

const TasksSection = ({ tasks, onToggle }) => (
  <>
    <div className="section-header">
      <h3><i className="fas fa-tasks"></i> Task Management</h3>
      <div className="actions">
        <button><i className="fas fa-filter"></i> Filter</button>
        <button className="primary"><i className="fas fa-plus"></i> New Task</button>
      </div>
    </div>
    <div className="task-list">
      {tasks.map((task, idx) => (
        <div className="task-item" key={idx}>
          <input
            type="checkbox"
            checked={task.done}
            onChange={() => onToggle(idx)}
          />
          <div className="task-info">
            <div className={`task-title ${task.done ? "done" : ""}`}>{task.title}</div>
            <div className="task-meta">
              <span>📅 {task.due}</span>
            </div>
          </div>
          <span className={`task-priority ${task.priority}`}>{task.priority}</span>
        </div>
      ))}
    </div>
  </>
);

const LaundrySection = ({ laundry }) => (
  <>
    <div className="section-header">
      <h3><i className="fas fa-tshirt"></i> Laundry Management</h3>
      <div className="actions">
        <button><i className="fas fa-sync-alt"></i> Update</button>
        <button className="primary"><i className="fas fa-plus"></i> Add Item</button>
      </div>
    </div>
    <div className="laundry-grid">
      {laundry.map((item, idx) => (
        <div className="laundry-item" key={idx}>
          <div className="icon">{item.icon}</div>
          <div className="name">{item.name}</div>
          <div className={`status ${item.status}`}>
            {item.status.replace("-", " ").toUpperCase()}
          </div>
        </div>
      ))}
    </div>
  </>
);

const SuppliesSection = ({ supplies }) => (
  <>
    <div className="section-header">
      <h3><i className="fas fa-boxes"></i> Supplies Inventory</h3>
      <div className="actions">
        <button><i className="fas fa-download"></i> Export</button>
        <button className="primary"><i className="fas fa-plus"></i> Add Stock</button>
      </div>
    </div>
    <div className="supplies-grid">
      {supplies.map((item, idx) => {
        const pct = Math.min(100, (item.stock / item.threshold) * 100);
        let cls = "";
        if (pct < 60) cls = "danger";
        else if (pct < 85) cls = "warning";
        return (
          <div className="supply-item" key={idx}>
            <div className="supply-name">{item.name}</div>
            <div className="supply-stock">{item.stock}</div>
            <div className="supply-unit">{item.unit}</div>
            <div className="supply-bar">
              <div className={`fill ${cls}`} style={{ width: `${Math.min(100, pct)}%` }}></div>
            </div>
          </div>
        );
      })}
    </div>
  </>
);

const LostSection = ({ lostItems }) => (
  <>
    <div className="section-header">
      <h3><i className="fas fa-search"></i> Lost &amp; Found</h3>
      <div className="actions">
        <button><i className="fas fa-filter"></i> Filter</button>
        <button className="primary"><i className="fas fa-plus"></i> Log Item</button>
      </div>
    </div>
    <div className="lost-grid">
      {lostItems.map((item, idx) => (
        <div className="lost-item" key={idx}>
          <div className="lost-name">{item.name}</div>
          <div className="lost-desc">{item.desc}</div>
          <div className="lost-meta">
            <span>📆 {item.date}</span>
            <span className="tag">{item.status}</span>
          </div>
        </div>
      ))}
    </div>
  </>
);

const ReportsSection = () => (
  <>
    <div className="section-header">
      <h3><i className="fas fa-chart-bar"></i> Reports &amp; Analytics</h3>
      <div className="actions">
        <button><i className="fas fa-download"></i> Export PDF</button>
        <button><i className="fas fa-calendar-alt"></i> This Month</button>
      </div>
    </div>
    <div className="reports-grid">
      <div className="report-card">
        <h4>📋 Cleaning Performance</h4>
        <div className="report-stat"><span>Rooms cleaned today</span><span className="val">42</span></div>
        <div className="report-stat"><span>Average time per room</span><span className="val">28 min</span></div>
        <div className="report-stat"><span>Staff on duty</span><span className="val">14</span></div>
        <div className="report-stat"><span>Completion rate</span><span className="val">94%</span></div>
      </div>
      <div className="report-card">
        <h4>🧺 Laundry Summary</h4>
        <div className="report-stat"><span>Items processed today</span><span className="val">187</span></div>
        <div className="report-stat"><span>In progress</span><span className="val">23</span></div>
        <div className="report-stat"><span>Pending pickup</span><span className="val">12</span></div>
        <div className="report-stat"><span>Completed</span><span className="val">152</span></div>
      </div>
      <div className="report-card">
        <h4>📦 Supply Usage</h4>
        <div className="report-stat"><span>Items below threshold</span><span className="val">3</span></div>
        <div className="report-stat"><span>Total SKUs</span><span className="val">28</span></div>
        <div className="report-stat"><span>Stock value</span><span className="val">$4,280</span></div>
        <div className="report-stat"><span>Reorder needed</span><span className="val">5</span></div>
      </div>
      <div className="report-card">
        <h4>🔍 Lost &amp; Found</h4>
        <div className="report-stat"><span>Items logged</span><span className="val">16</span></div>
        <div className="report-stat"><span>Returned to owner</span><span className="val">9</span></div>
        <div className="report-stat"><span>Unclaimed</span><span className="val">7</span></div>
        <div className="report-stat"><span>Resolved this month</span><span className="val">4</span></div>
      </div>
    </div>
  </>
);

const SettingsSection = ({ toggleSwitch }) => (
  <>
    <div className="section-header">
      <h3><i className="fas fa-cog"></i> Settings</h3>
      <div className="actions">
        <button className="primary"><i className="fas fa-save"></i> Save Changes</button>
      </div>
    </div>
    <div className="settings-grid">
      <div className="setting-group">
        <h4>🔔 Notifications</h4>
        <div className="setting-row">
          <div className="label">Email alerts <small>Get daily summaries via email</small></div>
          <div className="toggle-switch active" onClick={() => toggleSwitch(0, "notif")}>
            <div className="knob"></div>
          </div>
        </div>
        <div className="setting-row">
          <div className="label">Push notifications <small>Real-time updates on mobile</small></div>
          <div className="toggle-switch" onClick={() => toggleSwitch(1, "notif")}>
            <div className="knob"></div>
          </div>
        </div>
        <div className="setting-row">
          <div className="label">Weekly reports <small>Send every Monday morning</small></div>
          <div className="toggle-switch active" onClick={() => toggleSwitch(2, "notif")}>
            <div className="knob"></div>
          </div>
        </div>
      </div>
      <div className="setting-group">
        <h4>⚙️ Preferences</h4>
        <div className="setting-row">
          <div className="label">Room numbering <small>Display room numbers with floor prefix</small></div>
          <div className="toggle-switch active" onClick={() => toggleSwitch(0, "pref")}>
            <div className="knob"></div>
          </div>
        </div>
        <div className="setting-row">
          <div className="label">Dark mode <small>Switch to dark theme</small></div>
          <div className="toggle-switch" onClick={() => toggleSwitch(1, "pref")}>
            <div className="knob"></div>
          </div>
        </div>
        <div className="setting-row">
          <div className="label">Auto-refresh <small>Refresh data every 30 seconds</small></div>
          <div className="toggle-switch" onClick={() => toggleSwitch(2, "pref")}>
            <div className="knob"></div>
          </div>
        </div>
      </div>
    </div>
  </>
);

export default Housekeepingdash;