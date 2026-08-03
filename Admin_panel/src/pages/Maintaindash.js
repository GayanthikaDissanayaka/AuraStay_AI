import React, { useState } from 'react';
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
import './Maintaindash.css';

const Maintaindash = () => {
  const [activeTab, setActiveTab] = useState('requests');

  // Helper to render the correct panel
  const renderPanel = () => {
    switch (activeTab) {
      case 'requests':
        return <RequestsPanel />;
      case 'equipment':
        return <EquipmentPanel />;
      case 'preventive':
        return <PreventivePanel />;
      case 'emergency':
        return <EmergencyPanel />;
      case 'team':
        return <TeamPanel />;
      default:
        return <RequestsPanel />;
    }
  };

  return (
    <div className="mnt-app">
      <div className="app">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="brand">
            <div className="brand__mark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v4M12 18v4M4 4l2.5 2.5M17.5 17.5L20 20M4 20l2.5-2.5M17.5 6.5L20 4M2 12h4M18 12h4" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <div className="brand__text">
              <h1>MNT</h1>
              <span>control board</span>
            </div>
          </div>
          <nav className="navlist">
            <div
              className={`nav__item ${activeTab === 'requests' ? 'active' : ''}`}
              onClick={() => setActiveTab('requests')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
              </svg>
              Requests <span className="count">9</span>
            </div>
            <div
              className={`nav__item ${activeTab === 'equipment' ? 'active' : ''}`}
              onClick={() => setActiveTab('equipment')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="2.18"/>
                <path d="M8 2v20M16 2v20M2 8h20M2 16h20"/>
              </svg>
              Equipment <span className="count">24</span>
            </div>
            <div
              className={`nav__item ${activeTab === 'preventive' ? 'active' : ''}`}
              onClick={() => setActiveTab('preventive')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              Preventive <span className="count">7</span>
            </div>
            <div
              className={`nav__item ${activeTab === 'emergency' ? 'active' : ''}`}
              onClick={() => setActiveTab('emergency')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              Emergency <span className="count">3</span>
            </div>
            <div
              className={`nav__item ${activeTab === 'team' ? 'active' : ''}`}
              onClick={() => setActiveTab('team')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              Team
            </div>
          </nav>
          <div className="sidebar__foot">
            <span className="dot"></span> system online · v2.4.1
          </div>
        </aside>

        {/* Main */}
        <main className="main">
          {/* Top bar — changes based on active tab */}
          <TopBar activeTab={activeTab} />
          <div className="content">
            <div className="tab-panel">
              {renderPanel()}
            </div>
          </div>
        </main>
      </div>

      {/* Toast */}
      <div className="toast-wrap">
        <div className="toast">✓ Dashboard ready</div>
      </div>
    </div>
  );
};

// ---- TopBar component (dynamic title) ----
const TopBar = ({ activeTab }) => {
  const titles = {
    requests: 'Service Requests',
    equipment: 'Equipment Overview',
    preventive: 'Preventive Maintenance',
    emergency: 'Emergency Alerts',
    team: 'Team Members'
  };
  const subs = {
    requests: 'MTTR 4.2h · SLA 96.7%',
    equipment: '24 assets · 3 offline',
    preventive: '7 upcoming tasks',
    emergency: '3 active alerts',
    team: '2 members online'   // fixed to match your image
  };
  return (
    <header className="topbar">
      <div>
        <h2>{titles[activeTab]}</h2>
        <div className="topbar__sub">{subs[activeTab]}</div>
      </div>
      <div className="stats">
        <div className="stat ok"><b>24</b><span>open</span></div>
        <div className="stat amb"><b>9</b><span>in progress</span></div>
        <div className="stat warn"><b>3</b><span>overdue</span></div>
      </div>
      <div className="topbtns">
        <button className="btn btn--primary">+ New</button>
        <button className="btn btn--ghost">Filter</button>
      </div>
    </header>
  );
};

// ---- Panels ----
const RequestsPanel = () => (
  <>
    <div className="section-head">
      <h3>Active tickets · 9</h3>
      <div className="tools">
        <span className="badge badge--operational">SLA on track</span>
        <span className="badge badge--attention">3 overdue</span>
      </div>
    </div>
    <div className="ticket-grid">
      {/* Ticket 1 */}
      <div className="ticket">
        <div className="ticket__top">
          <div>
            <div className="ticket__id">#MNT-4821</div>
            <div className="ticket__title">Chiller #2 intermittent fault</div>
            <div className="ticket__meta">
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                Due 2026-07-28
              </span>
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                Ana R.
              </span>
            </div>
          </div>
          <span className="stamp stamp--high">HIGH</span>
        </div>
        <div className="stepper">
          <div className="stepper__node done"><div className="stepper__dot"></div><div className="stepper__line"></div><span className="stepper__label">Logged</span></div>
          <div className="stepper__node done"><div className="stepper__dot"></div><div className="stepper__line"></div><span className="stepper__label">Diagnose</span></div>
          <div className="stepper__node current"><div className="stepper__dot"></div><div className="stepper__line"></div><span className="stepper__label">Repair</span></div>
          <div className="stepper__node"><div className="stepper__dot"></div><span className="stepper__label">Verify</span></div>
        </div>
        <div className="ticket__row">
          <select defaultValue="In progress">
            <option value="Awaiting parts">Awaiting parts</option>
            <option value="In progress">In progress</option>
            <option value="On hold">On hold</option>
          </select>
          <span className="badge badge--elapsed">2h elapsed</span>
        </div>
        <div className="ticket__actions">
          <button className="btn btn--sm btn--primary">Update</button>
          <button className="btn btn--sm btn--ghost">Assign</button>
        </div>
      </div>
      {/* Ticket 2 */}
      <div className="ticket">
        <div className="ticket__top">
          <div>
            <div className="ticket__id">#MNT-4793</div>
            <div className="ticket__title">HVAC airflow low — Bldg 3</div>
            <div className="ticket__meta">
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                Due 2026-07-26
              </span>
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                Mike T.
              </span>
            </div>
          </div>
          <span className="stamp stamp--medium">MEDIUM</span>
        </div>
        <div className="stepper">
          <div className="stepper__node done"><div className="stepper__dot"></div><div className="stepper__line"></div><span className="stepper__label">Logged</span></div>
          <div className="stepper__node current"><div className="stepper__dot"></div><div className="stepper__line"></div><span className="stepper__label">Diagnose</span></div>
          <div className="stepper__node"><div className="stepper__dot"></div><div className="stepper__line"></div><span className="stepper__label">Repair</span></div>
          <div className="stepper__node"><div className="stepper__dot"></div><span className="stepper__label">Verify</span></div>
        </div>
        <div className="ticket__row">
          <select defaultValue="Diagnosing">
            <option value="Diagnosing">Diagnosing</option>
            <option value="Awaiting parts">Awaiting parts</option>
            <option value="On hold">On hold</option>
          </select>
          <span className="badge badge--attention">SLA breached</span>
        </div>
        <div className="ticket__actions">
          <button className="btn btn--sm btn--primary">Update</button>
          <button className="btn btn--sm btn--ghost">Assign</button>
        </div>
      </div>
      {/* Ticket 3 */}
      <div className="ticket">
        <div className="ticket__top">
          <div>
            <div className="ticket__id">#MNT-4778</div>
            <div className="ticket__title">Elevator door sensor calibration</div>
            <div className="ticket__meta">
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                Due 2026-08-02
              </span>
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                Sarah K.
              </span>
            </div>
          </div>
          <span className="stamp stamp--low">LOW</span>
        </div>
        <div className="stepper">
          <div className="stepper__node done"><div className="stepper__dot"></div><div className="stepper__line"></div><span className="stepper__label">Logged</span></div>
          <div className="stepper__node done"><div className="stepper__dot"></div><div className="stepper__line"></div><span className="stepper__label">Diagnose</span></div>
          <div className="stepper__node done"><div className="stepper__dot"></div><div className="stepper__line"></div><span className="stepper__label">Repair</span></div>
          <div className="stepper__node current"><div className="stepper__dot"></div><span className="stepper__label">Verify</span></div>
        </div>
        <div className="ticket__row">
          <select defaultValue="Verification">
            <option value="Awaiting parts">Awaiting parts</option>
            <option value="In progress">In progress</option>
            <option value="Verification">Verification</option>
          </select>
          <span className="badge badge--operational">on track</span>
        </div>
        <div className="ticket__actions">
          <button className="btn btn--sm btn--primary">Update</button>
          <button className="btn btn--sm btn--ghost">Assign</button>
        </div>
      </div>
    </div>
  </>
);

const EquipmentPanel = () => (
  <>
    <div className="section-head">
      <h3>All equipment · 24</h3>
      <div className="tools">
        <span className="badge badge--operational">12 online</span>
        <span className="badge badge--down">3 offline</span>
      </div>
    </div>
    <div className="chipbar">
      <span className="chip active">All</span>
      <span className="chip">HVAC</span>
      <span className="chip">Elevators</span>
      <span className="chip">Chillers</span>
      <span className="chip">Electrical</span>
    </div>
    <div className="equip-grid">
      <div className="equip-card">
        <div className="dial" style={{ '--dial-color': 'var(--green)', '--pct': '82' }}>
          <span>82%</span>
        </div>
        <div className="equip-body">
          <h4>Chiller #2</h4>
          <div className="sub">HVAC · Floor 3</div>
          <div className="equip-meta"><b>Status:</b> Operational · <b>Load:</b> 62%</div>
          <div className="equip-actions">
            <button className="btn btn--sm">Details</button>
            <button className="btn btn--sm btn--ghost">Maintain</button>
          </div>
        </div>
      </div>
      <div className="equip-card">
        <div className="dial" style={{ '--dial-color': 'var(--amber)', '--pct': '45' }}>
          <span>45%</span>
        </div>
        <div className="equip-body">
          <h4>Elevator B3</h4>
          <div className="sub">Vertical · Building 1</div>
          <div className="equip-meta"><b>Status:</b> Degraded · <b>Cycles:</b> 12.4k</div>
          <div className="equip-actions">
            <button className="btn btn--sm">Details</button>
            <button className="btn btn--sm btn--ghost">Maintain</button>
          </div>
        </div>
      </div>
      <div className="equip-card">
        <div className="dial" style={{ '--dial-color': 'var(--red)', '--pct': '12' }}>
          <span>12%</span>
        </div>
        <div className="equip-body">
          <h4>UPS Unit #7</h4>
          <div className="sub">Power · Server Room</div>
          <div className="equip-meta"><b>Status:</b> Critical · <b>Battery:</b> 12%</div>
          <div className="equip-actions">
            <button className="btn btn--sm btn--danger">Alert</button>
            <button className="btn btn--sm btn--ghost">Maintain</button>
          </div>
        </div>
      </div>
    </div>
  </>
);

const PreventivePanel = () => (
  <div className="two-col">
    <div className="panel">
      <h3>Upcoming Tasks</h3>
      <div className="sched-item">
        <div className="l"><h5>HVAC Filter Replacement</h5><p>Bldg 2 · Due 2026-08-01</p></div>
        <div className="r">4 days</div>
      </div>
      <div className="sched-item">
        <div className="l"><h5>Elevator Lubrication</h5><p>Bldg 3 · Due 2026-08-03</p></div>
        <div className="r">6 days</div>
      </div>
      <div className="sched-item">
        <div className="l"><h5>Fire Alarm Test</h5><p>All buildings · Due 2026-08-10</p></div>
        <div className="r">13 days</div>
      </div>
    </div>
    <div className="panel">
      <h3>Compliance Status</h3>
      <table>
        <thead><tr><th>Item</th><th>Health</th><th>Last Check</th></tr></thead>
        <tbody>
          <tr><td className="strong">HVAC</td><td><div className="health-bar"><i style={{width:'92%', background:'var(--green)'}}></i></div>92%</td><td className="mono">2026-07-20</td></tr>
          <tr><td className="strong">Electrical</td><td><div className="health-bar"><i style={{width:'78%', background:'var(--amber)'}}></i></div>78%</td><td className="mono">2026-07-18</td></tr>
          <tr><td className="strong">Fire Safety</td><td><div className="health-bar"><i style={{width:'96%', background:'var(--green)'}}></i></div>96%</td><td className="mono">2026-07-22</td></tr>
        </tbody>
      </table>
    </div>
  </div>
);

const EmergencyPanel = () => (
  <>
    <div className="emg-banner">
      <div className="pulse-dot"></div>
      <b>3 active emergencies</b>
      <span>Last updated: 2 min ago</span>
    </div>
    <div className="emg-card">
      <h4>⚠️ Chiller #2 Overheat</h4>
      <p>Temperature spike detected. Manual reset required.</p>
      <div className="emg-timer">Elapsed: 12 min</div>
      <div className="ticket__actions" style={{marginTop:10}}>
        <button className="btn btn--sm btn--danger">Acknowledge</button>
        <button className="btn btn--sm">Assign</button>
      </div>
    </div>
    <div className="emg-card">
      <h4>⚠️ Elevator B3 Stuck</h4>
      <p>Door sensor fault. Passengers evacuated.</p>
      <div className="emg-timer">Elapsed: 8 min</div>
      <div className="ticket__actions" style={{marginTop:10}}>
        <button className="btn btn--sm btn--danger">Acknowledge</button>
        <button className="btn btn--sm">Assign</button>
      </div>
    </div>
  </>
);

const TeamPanel = () => (
  <>
    <div className="section-head">
      <h3>Maintenance Team · 12 members</h3>
      <button className="btn btn--primary">+ Add Member</button>
    </div>
    <div className="team-grid">
      <div className="team-card">
        <div className="avatar">AR</div>
        <h4>Ana R.</h4>
        <div className="role">Lead Technician</div>
      </div>
      <div className="team-card">
        <div className="avatar">MT</div>
        <h4>Mike T.</h4>
        <div className="role">HVAC Specialist</div>
      </div>
      <div className="team-card">
        <div className="avatar">SK</div>
        <h4>Sarah K.</h4>
        <div className="role">Electrical Engineer</div>
      </div>
      <div className="team-card">
        <div className="avatar">JP</div>
        <h4>James P.</h4>
        <div className="role">Elevator Mechanic</div>
      </div>
    </div>
  </>
);

export default Maintaindash;