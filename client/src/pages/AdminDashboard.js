// src/pages/AdminDashboard.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import Pusher from 'pusher-js'; // ✅ 1. Import Pusher
import useAuth from "../hooks/useAuth";
import {
  FaBox,
  FaChartPie,
  FaFolder,
  FaSignOutAlt,
  FaMoon,
  FaSun,
  FaSearch,
} from "react-icons/fa";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import ItemsTable from "../components/ItemsTable";
import "../App.css";

// ✅ 2. A reusable notification banner component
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

export default function AdminDashboard() {
  useAuth();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // --- COMPONENT STATE ---
  const [items, setItems] = useState([]); // This is now our real-time source of truth
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [formData, setFormData] = useState({
    name: "", description: "", location: "", dateLost: "", type: "", status: "pending", category: "general", image: null,
  });
  const [editMode, setEditMode] = useState(false);
  const [editItemId, setEditItemId] = useState(null);
  const [error, setError] = useState(""); // For static errors
  const [previewImage, setPreviewImage] = useState(null);

  // ✅ 3. State for real-time notifications
  const [notification, setNotification] = useState('');
  const [adminNotification, setAdminNotification] = useState('');


  // --- 4. DATA FETCHING & REAL-TIME LOGIC ---

  // This effect runs ONLY ONCE to get the initial list of items.
  useEffect(() => {
    const fetchItems = async () => {
      try {
        console.log('[API FETCH DEBUG] AdminDashboard: Fetching initial items...');
        const res = await API.get("/items", { headers: { Authorization: `Bearer ${token}` } });
        setItems(res.data);
        console.log(`[API FETCH DEBUG] AdminDashboard: Successfully fetched ${res.data.length} items.`);
      } catch (err) {
        setError("Failed to fetch items.");
        console.error("ADMIN DASHBOARD: Failed to fetch initial items.", err);
      }
    };
    fetchItems();
  }, [token]);

  // This effect runs ONLY ONCE to set up all Pusher listeners.
  useEffect(() => {
    console.log('[Pusher DEBUG] AdminDashboard: Initializing Pusher...');
    const pusher = new Pusher(process.env.REACT_APP_PUSHER_KEY, {
      cluster: process.env.REACT_APP_PUSHER_CLUSTER,
    });

    // A. Subscribe to the PUBLIC 'items-channel'
    const itemsChannel = pusher.subscribe('items-channel');
    console.log('[Pusher DEBUG] AdminDashboard: Subscribed to items-channel.');

    itemsChannel.bind('new-item', (data) => {
      console.log('[Pusher DEBUG Admin] Received new-item:', data);
      setItems((prevItems) => [data.item, ...prevItems]);
      setNotification(`New item added: ${data.item.name}`);
    });

    itemsChannel.bind('item-updated', (data) => {
      console.log('[Pusher DEBUG Admin] Received item-updated:', data);
      setItems((prevItems) => prevItems.map((item) => (item.id === data.item.id ? data.item : item)));
      setNotification(`Item updated: ${data.item.name}`);
    });

    itemsChannel.bind('item-deleted', (data) => {
      console.log('[Pusher DEBUG Admin] Received item-deleted:', data);
      setItems((prevItems) => prevItems.filter((item) => item.id !== parseInt(data.itemId)));
      setNotification(`Item #${data.itemId} was removed.`);
    });

    // B. Subscribe to the PRIVATE 'admin-channel' for claims
    const adminChannel = pusher.subscribe('admin-channel');
    console.log('[Pusher DEBUG] AdminDashboard: Subscribed to admin-channel.');

    adminChannel.bind('new-claim', (data) => {
      console.log('[Pusher DEBUG Admin] Received new-claim:', data);
      setAdminNotification(data.message); // Use the dedicated admin notification state
    });

    // C. CRUCIAL: Cleanup function to prevent memory leaks
    return () => {
      console.log('[Pusher DEBUG Admin] Unsubscribing from all channels and disconnecting.');
      pusher.unsubscribe('items-channel');
      pusher.unsubscribe('admin-channel');
      pusher.disconnect();
    };
  }, []); // The empty dependency array ensures this runs only once.


  // --- 5. UPDATED EVENT HANDLERS (No more manual re-fetching!) ---

  const toggleDark = () => setDarkMode(!darkMode);

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setFormData({ ...formData, image: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const form = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key]) form.append(key, formData[key]);
    });

    try {
      if (editMode) {
        await API.put(`/items/${editItemId}`, form, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await API.post("/items", form, { headers: { Authorization: `Bearer ${token}` } });
      }
      // The Pusher 'new-item' or 'item-updated' event will now handle the UI update.
      console.log('[ACTION DEBUG] Form submitted successfully. Waiting for Pusher to update UI.');
      
      // Reset form state
      setFormData({ name: "", description: "", location: "", dateLost: "", type: "", status: "pending", category: "general", image: null });
      setEditMode(false);
      setEditItemId(null);
    } catch (err) {
      setError("Failed to save item.");
      console.error("Failed to save item:", err);
    }
  };

  const loadEdit = (item) => {
    setEditMode(true);
    setEditItemId(item.id);
    setFormData({
      name: item.name, description: item.description, location: item.location,
      dateLost: item.dateLost?.split("T")[0], type: item.type, status: item.status,
      category: item.category || "general", image: null,
    });
    // Scroll to the top to see the form
    window.scrollTo(0, 0);
  };

  const toggleStatus = async (item) => {
    const next = item.status === "pending" ? "approved" : item.status === "approved" ? "resolved" : "pending";
    try {
      await API.put(`/items/${item.id}`, { status: next }, { headers: { Authorization: `Bearer ${token}` } });
      // The Pusher 'item-updated' event will handle the UI update.
      console.log(`[ACTION DEBUG] Toggled status for item #${item.id}. Waiting for Pusher.`);
    } catch (err) {
      setError("Failed to update status.");
      console.error("Failed to update status:", err);
    }
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await API.delete(`/items/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      // The Pusher 'item-deleted' event will handle the UI update.
      console.log(`[ACTION DEBUG] Deleted item #${id}. Waiting for Pusher.`);
    } catch (err)      {
      setError("Failed to delete item.");
      console.error("Failed to delete item:", err);
    }
  };


  // --- 6. DERIVED STATE (Calculated on every render from real-time `items` state) ---

  const filteredItems = items.filter((item) => {
    const term = search.toLowerCase();
    return (
      item.name?.toLowerCase().includes(term) ||
      item.description?.toLowerCase().includes(term) ||
      item.location?.toLowerCase().includes(term) ||
      item.uploader?.name?.toLowerCase().includes(term)
    );
  });

  const totalItems = items.length;
  const totalLost = items.filter((i) => i.type === "missing").length;
  const totalFound = items.filter((i) => i.type === "found").length;
  const totalPending = items.filter((i) => i.status === "pending").length;

  const pieData = [{ name: "Lost", value: totalLost }, { name: "Found", value: totalFound }];
  const barData = [
    { name: "Pending", value: totalPending },
    { name: "Approved", value: items.filter((i) => i.status === "approved").length },
    { name: "Resolved", value: items.filter((i) => i.status === "resolved").length },
  ];
  const COLORS = ["#FF6B6B", "#4ECDC4", "#FFD93D"];
  const categories = [...new Set(items.map((i) => i.category || "general"))];


  // --- 7. JSX RENDER ---

  return (
    <div className={`d-flex ${darkMode ? "bg-dark text-light" : "bg-light text-dark"}`} style={{ minHeight: "100vh" }}>
      {/* Sidebar */}
      <div className={`p-3 shadow ${darkMode ? "bg-secondary" : "bg-white"}`} style={{ width: "240px" }}>
        <h3 className="fw-bold mb-4">⚡ Admin</h3>
        <ul className="nav flex-column">
          <li className="nav-item mb-2"><button className="btn w-100 text-start" onClick={() => setActiveTab("dashboard")}><FaChartPie className="me-2" /> Dashboard</button></li>
          <li className="nav-item mb-2"><button className="btn w-100 text-start" onClick={() => setActiveTab("items")}><FaBox className="me-2" /> All Items</button></li>
          <li className="nav-item mb-2"><button className="btn w-100 text-start" onClick={() => setActiveTab("categories")}><FaFolder className="me-2" /> Categories</button></li>
        </ul>
        <hr />
        <button className="btn btn-outline-secondary w-100 mb-2" onClick={toggleDark}>{darkMode ? <FaSun /> : <FaMoon />} {darkMode ? "Light" : "Dark"}</button>
        <button className="btn btn-danger w-100" onClick={logout}><FaSignOutAlt className="me-2" /> Logout</button>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 p-4">
        {error && <div className="alert alert-danger">{error}</div>}
        <NotificationBanner message={notification} onDismiss={() => setNotification('')} />
        <NotificationBanner message={adminNotification} onDismiss={() => setAdminNotification('')} type="warning" />

        {activeTab === "dashboard" && (
          <div>
            <h2 className="fw-bold mb-4">📊 Dashboard Overview</h2>
            <div className="row g-3 mb-4">
              <div className="col-md-3"><div className="card shadow text-center p-3 bg-primary text-light"><h4>Total Items</h4><h2>{totalItems}</h2></div></div>
              <div className="col-md-3"><div className="card shadow text-center p-3 bg-danger text-light"><h4>Lost Items</h4><h2>{totalLost}</h2></div></div>
              <div className="col-md-3"><div className="card shadow text-center p-3 bg-success text-light"><h4>Found Items</h4><h2>{totalFound}</h2></div></div>
              <div className="col-md-3"><div className="card shadow text-center p-3 bg-warning text-dark"><h4>Pending</h4><h2>{totalPending}</h2></div></div>
            </div>
            <div className="row g-4">
              <div className="col-md-6"><div className="card shadow p-3"><h5>Lost vs Found</h5><ResponsiveContainer width="100%" height={300}><PieChart><Pie data={pieData} cx="50%" cy="50%" labelLine={false} outerRadius={120} fill="#8884d8" dataKey="value" label>{pieData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div></div>
              <div className="col-md-6"><div className="card shadow p-3"><h5>Status Overview</h5><ResponsiveContainer width="100%" height={300}><BarChart data={barData}><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Bar dataKey="value" fill="#36A2EB" /></BarChart></ResponsiveContainer></div></div>
            </div>
          </div>
        )}

        {activeTab === "items" && (
          <div>
            <h2 className="fw-bold mb-4">📦 Manage Items</h2>
            <div className="input-group mb-3"><span className="input-group-text"><FaSearch /></span><input type="text" className="form-control" placeholder="Search items..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
            <form onSubmit={handleSubmit} className="card p-3 mb-4 shadow-sm">
              <div className="row g-3">
                <div className="col-md-6"><input type="text" name="name" placeholder="Item Name" value={formData.name} onChange={handleChange} className="form-control" required /></div>
                <div className="col-md-6"><input type="text" name="location" placeholder="Location" value={formData.location} onChange={handleChange} className="form-control" required /></div>
                <div className="col-md-12"><textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} className="form-control" required></textarea></div>
                <div className="col-md-4"><input type="date" name="dateLost" value={formData.dateLost} onChange={handleChange} className="form-control" required /></div>
                <div className="col-md-4"><select name="type" value={formData.type} onChange={handleChange} className="form-control" required><option value="">Select Type</option><option value="missing">Missing</option><option value="found">Found</option></select></div>
                <div className="col-md-4"><select name="category" value={formData.category} onChange={handleChange} className="form-control" required><option value="general">General</option><option value="electronics">Electronics</option><option value="clothing">Clothing</option><option value="books">Books</option><option value="other">Other</option></select></div>
                <div className="col-md-6"><input type="file" name="image" onChange={handleChange} className="form-control" /></div>
                <div className="col-md-6"><button type="submit" className="btn btn-success w-100">{editMode ? "Update Item" : "Add Item"}</button></div>
              </div>
            </form>
            <ItemsTable items={filteredItems} onEdit={loadEdit} onDelete={deleteItem} onToggleStatus={toggleStatus} />
          </div>
        )}

        {activeTab === "categories" && (
          <div>
            <h2 className="fw-bold mb-4">📁 Categories</h2>
            {categories.map((cat) => (<div key={cat} className="mb-4"><h5 className="text-capitalize">{cat}</h5><ItemsTable items={items.filter((i) => (i.category || "general") === cat)} readOnly={true} /></div>))}
          </div>
        )}
      </div>

      {previewImage && (
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-75 d-flex align-items-center justify-content-center" style={{ zIndex: 9999 }} onClick={() => setPreviewImage(null)}>
          <img src={`http://localhost:5000/uploads/${previewImage}`} alt="Full" className="img-fluid rounded" style={{ maxHeight: "90vh" }} />
        </div>
      )}
    </div>
  );
}