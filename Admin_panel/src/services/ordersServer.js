const express = require("express");
const http = require("http");
const { WebSocketServer } = require("ws");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws/orders" });

let orders = [
  {
    id: "1024",
    location: "Table 5",
    items: [
      { id: "m1", name: "Margherita pizza", price: 12.5, qty: 1 },
      { id: "b1", name: "Fresh orange juice", price: 4.0, qty: 1 },
    ],
    status: "preparing",
    createdAt: Date.now(),
  },
  {
    id: "1025",
    location: "Room 204",
    items: [{ id: "m2", name: "Club sandwich", price: 9.0, qty: 2 }],
    status: "ready",
    createdAt: Date.now(),
  },
];
let nextId = 1026;

function orderTotal(items) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

function broadcast(event, payload) {
  const message = JSON.stringify({ event, payload });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(message);
  });
}

wss.on("connection", (ws) => {
  ws.send(JSON.stringify({ event: "orders:init", payload: orders }));
});

app.get("/api/orders", (req, res) => {
  res.json(orders);
});

app.post("/api/orders", (req, res) => {
  const { location, items } = req.body;
  if (!location || !Array.isArray(items) || items.length === 0) {
    return res
      .status(400)
      .json({ error: "location and a non-empty items array are required" });
  }

  const order = {
    id: String(nextId++),
    location,
    items,
    total: orderTotal(items),
    status: "preparing",
    createdAt: Date.now(),
  };
  orders = [order, ...orders];

  broadcast("order:created", order);
  res.status(201).json(order);
});

const STATUS_FLOW = ["preparing", "ready", "served"];
app.patch("/api/orders/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const order = orders.find((o) => o.id === id);
  if (!order) return res.status(404).json({ error: "order not found" });
  if (!STATUS_FLOW.includes(status)) {
    return res.status(400).json({ error: "invalid status" });
  }

  order.status = status;
  broadcast("order:updated", order);
  res.json(order);
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Orders backend running on http://localhost:${PORT}`);
  console.log(`WebSocket endpoint: ws://localhost:${PORT}/ws/orders`);
});

app.delete("/api/orders/:id", (req, res) => {
  const { id } = req.params;
  const exists = orders.some((o) => o.id === id);
  if (!exists) return res.status(404).json({ error: "order not found" });

  orders = orders.filter((o) => o.id !== id);
  broadcast("order:deleted", { id });
  res.status(204).end();
});