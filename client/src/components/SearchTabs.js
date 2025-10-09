// src/components/SearchTabs.js
import React, { useState, useMemo } from "react";
import ItemsTable from "./ItemsTable";
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { FaSearch } from "react-icons/fa";

// A reusable modal component for submitting a claim
const ClaimModal = ({ item, show, handleClose, onClaimSuccess }) => {
    // ... (This component is perfect as is, no changes needed)
    const [reason, setReason] = useState('');
    const [error, setError] = useState('');
    const token = localStorage.getItem("token");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const API = await import("../services/api").then(mod => mod.default);
            await API.post('/claims', { itemId: item.id, reason }, { headers: { Authorization: `Bearer ${token}` } });
            onClaimSuccess();
            handleClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit claim.');
            console.error("Claim submission error:", err);
        }
    };

    if (!item) return null;

    return (
        <Modal show={show} onHide={handleClose} centered>
            <Modal.Header closeButton><Modal.Title>Claim: {item.name}</Modal.Title></Modal.Header>
            <Modal.Body>
                {error && <Alert variant="danger">{error}</Alert>}
                <p>You are submitting a claim for the item described as: <strong>"{item.description}"</strong>.</p>
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label>Why do you believe this item is yours?</Form.Label>
                        <Form.Control as="textarea" rows={4} value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g., It has a specific scratch on the corner..." required />
                    </Form.Group>
                    <Button variant="primary" type="submit" className="w-100">Submit Claim</Button>
                </Form>
            </Modal.Body>
        </Modal>
    );
};


// Main search and browse component
export default function SearchTabs({ items }) {
  // ✅ 1. ADDED STATE FOR ALL FILTER CONTROLS
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  
  // State for claim modal
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // ✅ 2. USEMEMO FOR EFFICIENT, REAL-TIME FILTERING
  // This logic runs on the client-side, filtering the 'items' prop from the dashboard.
  const filteredItems = useMemo(() => {
    // If no filters are active, show all items.
    if (!searchTerm && !category && !status && !startDate && !endDate) {
      return items;
    }

    console.log('[SearchTabs DEBUG] Applying client-side filters...');
    return items.filter(item => {
      const itemDate = new Date(item.dateLost);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && end && (itemDate < start || itemDate > end)) return false;
      if (status && item.status !== status) return false;
      if (category && item.category !== category) return false;
      if (searchTerm && !`${item.name} ${item.description} ${item.location}`.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      
      return true; // Item passes all active filters
    });
  }, [items, searchTerm, category, status, startDate, endDate]);


  // Handler to open the claim modal
  const handleClaimClick = (item) => {
    setSelectedItem(item);
    setShowClaimModal(true);
  };
  
  // A check for the initial loading state from the parent
  const isLoading = !items;

  return (
    <div>
      <h2 className="fw-bold mb-4">🔍 Browse & Search Items</h2>
      
      {/* ✅ 3. RESTORED AND IMPROVED THE FILTER UI */}
      <div className="card shadow-sm p-3 mb-4">
          <div className="row g-3">
            <div className="col-md-12">
                <label className="form-label">Search Term</label>
                <div className="input-group">
                    <span className="input-group-text"><FaSearch /></span>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search by name, description, location..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>
            <div className="col-md-3">
                <label className="form-label">Category</label>
                <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                    <option value="">All Categories</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Books & Stationery">Books & Stationery</option>
                </select>
            </div>
            <div className="col-md-3">
                <label className="form-label">Status</label>
                <select className="form-select" value={status} onChange={e => setStatus(e.target.value)}>
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="resolved">Resolved</option>
                </select>
            </div>
            <div className="col-md-3">
                <label className="form-label">From Date</label>
                <input type="date" className="form-control" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div className="col-md-3">
                <label className="form-label">To Date</label>
                <input type="date" className="form-control" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
          </div>
      </div>
      
      {/* --- Results Section --- */}
      <h4 className="fw-bold mb-3">
        Showing {filteredItems.length} of {items.length} items
      </h4>
      {isLoading ? (
        <p>Loading items...</p>
      ) : (
        // Pass the FILTERED items and the onClaim handler to the ItemsTable
        <ItemsTable items={filteredItems} onClaim={handleClaimClick} />
      )}
      
      {/* Render the claim modal */}
      <ClaimModal 
          item={selectedItem}
          show={showClaimModal}
          handleClose={() => setShowClaimModal(false)}
          onClaimSuccess={() => {
              alert('Your claim has been submitted for review!');
          }}
      />
    </div>
  );
}