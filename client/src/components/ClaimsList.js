// src/components/ClaimsList.js
import React from "react";
import { Button, Card, Badge } from 'react-bootstrap';
import API from '../services/api';

export default function ClaimsList({ claims, setClaims }) {
  const token = localStorage.getItem("token");

  const handleResolve = async (itemId, claimId) => {
    if (!window.confirm("Are you sure you have received this item? This action is final and will close the claim.")) return;
    try {
      console.log(`[ACTION DEBUG] Student resolving item #${itemId}`);
      // Call the new backend endpoint
      const res = await API.put(`/items/${itemId}/resolve`, {}, { headers: { Authorization: `Bearer ${token}` } });

      // Update the local state to reflect the change immediately without a full refresh
      setClaims(prevClaims =>
        prevClaims.map(claim =>
          claim.itemId === itemId ? { ...claim, item: res.data, status: 'resolved' } : claim
        ).map(claim =>
          claim.id === claimId ? { ...claim, status: 'resolved' } : claim
        )
      );
      
      alert('Item successfully marked as resolved. Thank you!');
    } catch (err) {
      console.error('Failed to resolve item:', err);
      alert('Could not mark item as resolved. Please try again.');
    }
  };

  if (!claims) return <p>⏳ Loading your claims...</p>;

  return (
    <div>
      <h2 className="fw-bold mb-4">📑 My Submitted Claims</h2>
      {claims.length === 0 ? (
        <p className="text-muted">You have not submitted any claims yet.</p>
      ) : (
        <div className="row g-3">
          {claims.map((claim) => (
            <div className="col-lg-4 col-md-6" key={claim.id}>
              <Card className="shadow-sm h-100">
                <Card.Header className="fw-bold">{claim.item?.name || "Item not found"}</Card.Header>
                <Card.Body>
                  <Card.Text className="small fst-italic">Your Reason: "{claim.reason}"</Card.Text>
                  <Badge bg={
                      claim.status === "pending" ? "warning"
                      : claim.status === "approved" ? "success"
                      : claim.status === "rejected" ? "danger"
                      : "secondary"
                  }>
                    Status: {claim.status}
                  </Badge>
                </Card.Body>
                <Card.Footer>
                  {/* ✅ Show resolve button ONLY if the claim status is 'approved' */}
                  {claim.status === 'approved' && (
                    <Button variant="primary" size="sm" className="w-100" onClick={() => handleResolve(claim.itemId, claim.id)}>
                      I Have Received This Item (Mark as Resolved)
                    </Button>
                  )}
                  <small className="text-muted d-block text-center mt-2">
                    Submitted: {new Date(claim.createdAt).toLocaleDateString()}
                  </small>
                </Card.Footer>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}