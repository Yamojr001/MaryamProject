// src/components/SearchTabs.js
import React, { useState, useEffect } from "react";
import API from "../services/api";
import ItemsTable from "./ItemsTable";
import { Modal, Button, Form, Alert } from 'react-bootstrap';

// A reusable modal component for submitting a claim
const ClaimModal = ({ item, show, handleClose, onClaimSuccess }) => {
    const [reason, setReason] = useState('');
    const [error, setError] = useState('');
    const token = localStorage.getItem("token");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            console.log(`[Claim DEBUG] Submitting claim for item ID: ${item.id}`);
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
            <Modal.Header closeButton>
                <Modal.Title>Claim: {item.name}</Modal.Title>
            </Modal.Header>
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

// Main search component
export default function SearchTabs({items}) { // Now receives items as a prop from StudentDashboard
  const [loading, setLoading] = useState(!items); // Set loading based on prop

  // State for claim modal
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    if(items && items.length > 0) {
      setLoading(false);
    }
  }, [items]);

  // Handler to open the claim modal
  const handleClaimClick = (item) => {
    setSelectedItem(item);
    setShowClaimModal(true);
  };

  return (
    <div>
      <h2 className="fw-bold mb-4">🔍 All Available Items</h2>
      <p className="text-muted">Browse all items currently in the system. If you see an item that belongs to you, you can submit a claim for it.</p>
      
      {loading ? (
        <p>Loading items...</p>
      ) : (
        // Pass the onClaim handler to the ItemsTable
        <ItemsTable items={items} onClaim={handleClaimClick} />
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