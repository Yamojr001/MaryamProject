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
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [notification, setNotification] = useState('');
  
  // ✅ 1. ADDED STATE for global loading and error handling
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- REAL-TIME DATA STATE ---
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);

  // --- DATA FETCHING & REAL-TIME LOGIC ---

  // Effect for fetching the initial data for the entire dashboard
  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true); // Set loading to true at the start of the fetch
      setError(null);     // Clear any previous errors
      try {
        console.log('[API FETCH DEBUG] StudentDashboard: Fetching initial data...');
        const [itemsRes, claimsRes] = await Promise.all([
          API.get("/items", { headers: { Authorization: `Bearer ${token}` } }),
          API.get("/claims", { headers: { Authorization: `Bearer ${token}` } })
        ]);

        // Basic validation to ensure we got arrays back
        if (!Array.isArray(itemsRes.data) || !Array.isArray(claimsRes.data)) {
            throw new Error("Received invalid data structure from the server.");
        }

        setItems(itemsRes.data);
        setClaims(claimsRes.data);
        console.log('[API FETCH DEBUG] StudentDashboard: Successfully fetched initial data.');
      } catch (err) {
        console.error("STUDENT DASHBOARD: Failed to fetch initial data:", err);
        setError("Could not load dashboard data. Please check your connection and try refreshing the page.");
      } finally {
        setIsLoading(false); // Set loading to false once fetching is complete (either success or fail)
      }
    };
    fetchInitialData();
  }, [token]);

  // Effect for setting up Pusher subscriptions
  useEffect(() => {
    console.log('[Pusher DEBUG] StudentDashboard: Initializing Pusher...');
    const pusher = new Pusher(process.env.REACT_APP_PUSHER_KEY, { cluster: process.env.REACT_APP_PUSHER_CLUSTER });
    const channel = pusher.subscribe('items-channel');
    console.log('[Pusher DEBUG] StudentDashboard: Subscribed to items-channel.');

    channel.bind('new-item', data => { setItems(prev => [data.item, ...prev]); setNotification(`A new item was just added: ${data.item.name}`); });
    channel.bind('item-updated', data => { setItems(prev => prev.map(item => (item.id === data.item.id ? data.item : item))); setNotification(`An item's status was updated: ${data.item.name}`); });
    channel.bind('item-deleted', data => { setItems(prev => prev.filter(item => item.id !== parseInt(data.itemId))); setNotification(`An item was removed from the list.`); });

    return () => {
      console.log('[Pusher DEBUG Student] Unsubscribing from items-channel and disconnecting.');
      pusher.unsubscribe('items-channel');
      pusher.disconnect();
    };
  }, []);

  // --- UI HANDLERS ---
  const toggleDark = () => setDarkMode(!darkMode);
  const logout = () => { localStorage.clear(); navigate("/login"); };

  // ✅ 2. NEW RENDER FUNCTION to handle loading/error states before rendering children
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="text-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading Dashboard Data...</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="alert alert-danger mx-auto mt-5" style={{ maxWidth: '600px' }}>
          <h4>An Error Occurred</h4>
          <p>{error}</p>
        </div>
      );
    }
    // If everything is fine, render the content for the active tab
    switch (activeTab) {
      case "dashboard":
        return <StudentStats items={items} />;
      case "request":
        return <RequestForm />;
      case "search":
        return <SearchTabs items={items} />; // Pass the loaded items down
      case "claims":
        // Pass both claims and the function to update them
        return <ClaimsList claims={claims} setClaims={setClaims} />;
      default:
        return <StudentStats items={items} />;
    }
  };

  return (
    <div className={`d-flex ${darkMode ? "bg-dark text-light" : "bg-light text-dark"}`} style={{ minHeight: "100vh" }}>
      <StudentSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        toggleDark={toggleDark}
        logout={logout}
      />
      <div className="flex-grow-1 p-4">
        <NotificationBanner message={notification} onDismiss={() => setNotification('')} />
        {/* ✅ 3. Call the renderContent function to display the correct UI */}
        {renderContent()}
      </div>
    </div>
  );
}