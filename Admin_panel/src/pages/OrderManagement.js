import React, { useState, useEffect, useRef } from "react";
import "./OrderManagement.css";

const API_BASE = "http://localhost:4000";
const WS_URL = "ws://localhost:4000/ws/orders";
const RECONNECT_DELAY = 3000;
const URGENT_AFTER_SECONDS = 15 * 60;

const LANES = [
  { key: "preparing", label: "Preparing", next: "ready", nextLabel: "Ready" },
  { key: "ready", label: "Ready", next: "served", nextLabel: "Served" },
  { key: "served", label: "Served", next: null, nextLabel: null },
];

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [search, setSearch] = useState("");
  const [now, setNow] = useState(Date.now());
  const [flashIds, setFlashIds] = useState(new Set());
  const [soundOn, setSoundOn] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const wsRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const pushToast = (message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  };

  useEffect(() => {
    let reconnectTimer;

    const loadOrders = () => {
      fetch(`${API_BASE}/api/orders`)
        .then((res) => res.json())
        .then(setOrders)
        .catch(() => pushToast("Couldn't reach the orders server", "error"));
    };

    const connect = () => {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;
      ws.onopen = () => setIsConnected(true);
      ws.onmessage = (event) => {
        const { event: type, payload } = JSON.parse(event.data);
        if (type === "orders:init") setOrders(payload);
        else if (type === "order:created") {
          setOrders((prev) => [payload, ...prev]);
          flashOrder(payload.id);
          playChime();
          pushToast(`New ticket #${payload.id} — ${payload.location}`, "new");
        } else if (type === "order:updated") {
          setOrders((prev) => prev.map((o) => (o.id === payload.id ? payload : o)));
        } else if (type === "order:deleted") {
          setOrders((prev) => prev.filter((o) => o.id !== payload.id));
          pushToast(`Ticket #${payload.id} voided`, "warn");
        }
      };
      ws.onclose = () => {
        setIsConnected(false);
        reconnectTimer = setTimeout(connect, RECONNECT_DELAY);
      };
      ws.onerror = () => ws.close();
    };

    loadOrders();
    connect();
    return () => {
      clearTimeout(reconnectTimer);
      wsRef.current?.close();
    };
  }, []);

  const flashOrder = (id) => {
    setFlashIds((prev) => new Set(prev).add(id));
    setTimeout(() => {
      setFlashIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 3000);
  };

  const playChime = () => {
    if (soundOn) audioRef.current?.play().catch(() => {});
  };

  const updateStatus = (id, status) => {
    fetch(`${API_BASE}/api/orders/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).catch(() => pushToast("Couldn't update that ticket", "error"));
  };

  const cancelOrder = (id) => {
    fetch(`${API_BASE}/api/orders/${id}`, { method: "DELETE" }).catch(() =>
      pushToast("Couldn't void that ticket", "error")
    );
    setConfirmCancelId(null);
  };

  const timeAgo = (createdAt) => {
    const seconds = Math.floor((now - createdAt) / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m`;
  };

  const isUrgent = (order) =>
    order.status !== "served" &&
    Math.floor((now - order.createdAt) / 1000) > URGENT_AFTER_SECONDS;

  const matchesSearch = (o) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      o.id.toLowerCase().includes(term) ||
      o.location.toLowerCase().includes(term) ||
      o.items.some((i) => i.name.toLowerCase().includes(term))
    );
  };

  return (
    <div className="rail-page">
      <audio
        ref={audioRef}
        src="https://cdn.jsdelivr.net/gh/naptha/[email protected]/notification.mp3"
        preload="auto"
      />

      <div className="toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>

      {confirmCancelId && (
        <div className="modal-backdrop" onClick={() => setConfirmCancelId(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>Void ticket #{confirmCancelId}?</h3>
            <p>This can't be undone.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setConfirmCancelId(null)}>
                Keep it
              </button>
              <button className="btn-danger" onClick={() => cancelOrder(confirmCancelId)}>
                Void ticket
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="rail-header">
        <div className="rail-title">
          <span className="rail-kicker">Kitchen · Live Queue</span>
          <h1>Order Rail</h1>
        </div>
        <div className="rail-header-right">
          <input
            className="rail-search"
            placeholder="Find ticket, table, or item"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="sound-toggle" onClick={() => setSoundOn((s) => !s)}>
            {soundOn ? "🔊" : "🔇"}
          </button>
          <div className={`rail-status ${isConnected ? "" : "offline"}`}>
            <span className="rail-dot" />
            {isConnected ? "Live" : "Reconnecting"}
          </div>
        </div>
      </header>

      <div className="rail-lanes">
        {LANES.map((lane) => {
          const laneOrders = orders
            .filter((o) => o.status === lane.key && matchesSearch(o))
            .sort((a, b) => b.createdAt - a.createdAt);

          return (
            <div className="lane" key={lane.key}>
              <div className={`lane-head lane-head-${lane.key}`}>
                <span>{lane.label}</span>
                <span className="lane-count">{laneOrders.length}</span>
              </div>

              <div className="lane-body">
                {laneOrders.length === 0 && (
                  <div className="lane-empty">Nothing here right now</div>
                )}

                {laneOrders.map((order) => {
                  const total =
                    order.total ??
                    order.items.reduce((sum, i) => sum + i.price * i.qty, 0);
                  const urgent = isUrgent(order);

                  return (
                    <div
                      className={`ticket ${flashIds.has(order.id) ? "flash-new" : ""} ${
                        urgent ? "urgent" : ""
                      }`}
                      key={order.id}
                    >
                      <div className="ticket-clip" />
                      <div className="ticket-row ticket-top">
                        <span className="ticket-id">#{order.id}</span>
                        <span className="ticket-time">{timeAgo(order.createdAt)}</span>
                      </div>
                      <div className="ticket-location">{order.location}</div>
                      {urgent && <div className="ticket-urgent">RUNNING LATE</div>}

                      <div className="ticket-items">
                        {order.items.map((item) => (
                          <div className="ticket-item" key={item.id}>
                            <span>{item.qty}× {item.name}</span>
                            <span>${(item.price * item.qty).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="ticket-total">
                        <span>Total</span>
                        <span>${total.toFixed(2)}</span>
                      </div>

                      <div className="ticket-perf" />

                      <div className="ticket-actions">
                        {lane.next && (
                          <button
                            className={`advance-btn advance-${lane.key}`}
                            onClick={() => updateStatus(order.id, lane.next)}
                          >
                            Send to {lane.nextLabel}
                          </button>
                        )}
                        <button
                          className="void-btn"
                          onClick={() => setConfirmCancelId(order.id)}
                        >
                          Void
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}