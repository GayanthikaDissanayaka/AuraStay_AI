import React, { useState, useEffect } from "react";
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
  onAuthStateChanged,
} from "firebase/firestore";
import { onAuthStateChanged as onAuthStateChangedAuth } from "firebase/auth";
import "./Restaurantdash.css";
import MenuManagement from "./MenuManagement";
import OrderManagement from "./OrderManagement";

const Restaurantdash = () => {
  const [active, setActive] = useState("dashboard");
  const [ownerName, setOwnerName] = useState("Loading...");
  const [ownerRole, setOwnerRole] = useState("Restaurant Admin");

  // ---- Load the logged-in owner's details ----
  useEffect(() => {
    const unsubscribe = onAuthStateChangedAuth(auth, async (user) => {
      if (!user) {
        setOwnerName("Guest");
        return;
      }

      try {
        // Look up the owner's profile doc in Firestore (recommended,
        // since Firebase Auth's displayName is often blank for
        // email/password signups)
        const userDocRef = doc(db, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const data = userDocSnap.data();
          setOwnerName(data.name || data.fullName || user.displayName || user.email);
          if (data.role) setOwnerRole(data.role);
        } else {
          // Fallback to whatever Auth has
          setOwnerName(user.displayName || user.email || "Owner");
        }
      } catch (err) {
        console.error("Failed to load owner profile:", err);
        setOwnerName(user.displayName || user.email || "Owner");
      }
    });

    return () => unsubscribe();
  }, []);

  // ---- Initials for the avatar, generated from the real name ----
  const getInitials = (name) => {
    if (!name) return "?";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const menuItems = [
    { name: "Seafood Pasta", category: "Main Course", price: "$18", status: "Available" },
    { name: "Chicken Burger", category: "Fast Food", price: "$12", status: "Available" },
    { name: "Chocolate Cake", category: "Dessert", price: "$8", status: "Low Stock" },
  ];

  const orders = [
    { id: "#1024", item: "Pizza + Juice", table: "Table 5", status: "Preparing" },
    { id: "#1025", item: "Dinner Set", table: "Room 204", status: "Ready" },
  ];

  const renderContent = () => {
    switch (active) {
      case "dashboard":
        return (
          <>
            <h1>Good Morning, {ownerName} 👨‍🍳</h1>
            <p>Manage restaurant operations efficiently</p>

            <div className="stats">
              <div className="stat-card">
                <h3>Today's Orders</h3>
                <strong>24</strong>
                <p>+12% from yesterday</p>
              </div>

              <div className="stat-card">
                <h3>Revenue</h3>
                <strong>$4850</strong>
                <p>Today's sales</p>
              </div>

              <div className="stat-card">
                <h3>Tables</h3>
                <strong>32</strong>
                <p>8 Available</p>
              </div>

              <div className="stat-card">
                <h3>Kitchen</h3>
                <strong>12</strong>
                <p>Preparing</p>
              </div>
            </div>

            <div className="grid">
              <div className="panel">
                <h2>🔥 Kitchen Orders</h2>
                {orders.map((order) => (
                  <div className="order-card" key={order.id}>
                    <div>
                      <h4>{order.id}</h4>
                      <p>{order.item}</p>
                    </div>
                    <span className={order.status}>{order.status}</span>
                  </div>
                ))}
              </div>

              <div className="panel">
                <h2>📦 Inventory</h2>
                <div className="inventory">
                  Chicken
                  <b>12 Kg</b>
                </div>
                <div className="inventory">
                  Tomatoes
                  <b className="warning">Low Stock</b>
                </div>
              </div>
            </div>
          </>
        );

      case "menu":
        return <MenuManagement />;

      case "orders":
        return <OrderManagement />;

      case "tables":
        return (
          <div className="panel">
            <h1>🪑 Table Management</h1>
            <div className="table-box">Table 1 - Available</div>
            <div className="table-box occupied">Table 2 - Occupied</div>
            <div className="table-box">Table 3 - Available</div>
          </div>
        );

      case "kitchen":
        return (
          <div className="panel">
            <h1>👨‍🍳 Kitchen Dashboard</h1>
            <h3>Preparing Orders : 12</h3>
            <h3>Ready Orders : 8</h3>
          </div>
        );

      case "inventory":
        return (
          <div className="panel">
            <h1>📦 Inventory</h1>
            <p>Chicken Stock : 12 Kg</p>
            <p>Rice Stock : 50 Kg</p>
            <p className="warning">Tomatoes : Low Stock</p>
          </div>
        );

      case "billing":
        return (
          <div className="panel">
            <h1>💳 Billing</h1>
            <h2>Today's Revenue : $4850</h2>
            <p>Completed Payments : 36</p>
          </div>
        );

      case "reports":
        return (
          <div className="panel">
            <h1>📈 Reports</h1>
            <p>Monthly Sales : $45,000</p>
            <p>Total Orders : 1200</p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="restaurant-page">
      <aside className="sidebar">
        <h2>
          🍽️ Food<span>Hub</span>
        </h2>

        <nav>
          <a onClick={() => setActive("dashboard")}>📊 Dashboard</a>
          <a onClick={() => setActive("menu")}>🍴 Menu Management</a>
          <a onClick={() => setActive("orders")}>🛒 Orders</a>
          <a onClick={() => setActive("tables")}>🪑 Table Management</a>
          <a onClick={() => setActive("kitchen")}>👨‍🍳 Kitchen Dashboard</a>
          <a onClick={() => setActive("inventory")}>📦 Inventory</a>
          <a onClick={() => setActive("billing")}>💳 Billing</a>
          <a onClick={() => setActive("reports")}>📈 Reports</a>
        </nav>

        <div className="profile">
          <div className="avatar">{getInitials(ownerName)}</div>
          <div>
            <h4>{ownerName}</h4>
            <p>{ownerRole}</p>
          </div>
        </div>
      </aside>

      <main className="main">{renderContent()}</main>
    </div>
  );
};

export default Restaurantdash;