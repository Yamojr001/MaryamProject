// src/pages/StudentDashboard.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Pusher from 'pusher-js';
import API from "../services/api";

// Import your child components
import StudentSidebar from "../components/StudentSidebar";
import StudentStats from "../components/StudentStats";
import RequestForm from "../components/RequestForm";
import SearchTabs from "../components/SearchTabs";
import ClaimsList from "../components/ClaimsList";

// A simple, reusable notification banner component
const NotificationBanner = ({ message, onDismiss, type = 'info' }) => {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => onDismiss(), 6000); // Hide after 6 seconds
      return () => clearTimeout(timer);
    }
  }, [message, onDismiss]);

  if (!message) return null;
  return (
    <div className={`alert alert-${type} alert-dismissible fade show`} role="alert" style={{ zIndex: 1050, position: 'fixed', top: '20px', right: '20px', minWidth: '300px' }}>
      {message}
      <button type="button" className="btn-close" onClick={onDismiss}></button>
    </div>
  );
};


export default function StudentDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // --- UI STATE ---
  // This state is managed by the dashboard and passed down to the sidebar
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [notification, setNotification] = useState('');

  // --- REAL-TIME DATA STATE ---
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);

  // --- DATA FETCHING & REAL-TIME LOGIC ---

  // Effect for fetching the initial data for the entire dashboard
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        console.log('[API FETCH DEBUG] StudentDashboard: Fetching initial data...');
        const [itemsRes, claimsRes] = await Promise.all([
          API.get("/items", { headers: { Authorization: `Bearer ${token}` } }),
          API.get("/claims", { headers: { Authorization: `Bearer ${token}` } })
        ]);
        setItems(itemsRes.data);
        setClaims(claimsRes.data);
        console.log('[API FETCH DEBUG] StudentDashboard: Successfully fetched initial data.');
      } catch (err) {
        console.error("STUDENT DASHBOARD: Failed to fetch initial data:", err);
      }
    };
    fetchInitialData();
  }, [token]);

  // Effect for setting up Pusher subscriptions
  useEffect(() => {
    console.log('[Pusher DEBUG] StudentDashboard: Initializing Pusher...');
    const pusher = new Pusher(process.env.REACT_APP_PUSHER_KEY, {
      cluster: process.env.REACT_APP_PUSHER_CLUSTER,
    });
    const channel = pusher.subscribe('items-channel');
    console.log('[Pusher DEBUG] StudentDashboard: Subscribed to items-channel.');

    channel.bind('new-item', (data) => {
      console.log('[Pusher DEBUG Student] Received new-item:', data);
      setItems((prevItems) => [data.item, ...prevItems]);
      setNotification(`A new item was just added: ${data.item.name}`);
    });

    channel.bind('item-updated', (data) => {
      console.log('[Pusher DEBUG Student] Received item-updated:', data);
      setItems((prevItems) =>
        prevItems.map((item) => (item.id === data.item.id ? data.item : item))
      );
      setNotification(`An item's status was updated: ${data.item.name}`);
    });

    channel.bind('item-deleted', (data) => {
      console.log('[Pusher DEBUG Student] Received item-deleted:', data);
      setItems((prevItems) => prevItems.filter((item) => item.id !== parseInt(data.itemId)));
      setNotification(`An item was removed from the list.`);
    });

    // Cleanup function to prevent memory leaks when the user navigates away
    return () => {
      console.log('[Pusher DEBUG Student] Unsubscribing from items-channel and disconnecting.');
      pusher.unsubscribe('items-channel');
      pusher.disconnect();
    };
  }, []); // Empty dependency array ensures this runs only once

  // --- UI HANDLERS ---
  const toggleDark = () => setDarkMode(!darkMode);

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div
      className={`d-flex ${darkMode ? "bg-dark text-light" : "bg-light text-dark"}`}
      style={{ minHeight: "100vh" }}
    >
      {/* Sidebar Component */}
      {/* ✅ FIX: All necessary props are now passed down to the sidebar */}
      <StudentSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        toggleDark={toggleDark}
        logout={logout}
      />

      {/* Main Content Area */}
      <div className="flex-grow-1 p-4">
        <NotificationBanner message={notification} onDismiss={() => setNotification('')} />

        {/* Conditional rendering of child components based on the active tab */}
        {/* Real-time data is passed down as props to the relevant components */}
        {activeTab === "dashboard" && <StudentStats items={items} />}
        {activeTab === "request" && <RequestForm />}
        {activeTab === "search" && <SearchTabs />}
        {activeTab === "claims" && <ClaimsList claims={claims} />}
      </div>
    </div>
  );
}