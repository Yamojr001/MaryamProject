// src/components/AdminClaimsTab.js
import React, { useState, useEffect } from "react";
import API from "../services/api";
import { Button, Card, Col, Row, Badge, Accordion } from 'react-bootstrap';
import { FaCheck, FaTimes } from "react-icons/fa";

export default function AdminClaimsTab() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  // Function to fetch all claims from the admin endpoint
  const fetchAllClaims = async () => {
    try {
      console.log('[AdminClaims DEBUG] Fetching all claims from /api/admin/claims...');
      const res = await API.get("/admin/claims", { headers: { Authorization: `Bearer ${token}` } });
      setClaims(res.data);
      console.log(`[AdminClaims DEBUG] Successfully fetched ${res.data.length} claims.`);
    } catch (err) {
      console.error("❌ Failed to fetch claims for admin", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch claims when the component mounts
  useEffect(() => {
    fetchAllClaims();
  }, [token]);

  // Handler to approve or reject a claim
  const handleUpdateStatus = async (claimId, status) => {
    const action = status === 'approved' ? 'approve' : 'reject';
    if (!window.confirm(`Are you sure you want to ${action} this claim?`)) return;

    try {
        console.log(`[ACTION DEBUG] Admin: ${action} claim #${claimId}`);
        await API.put(`/admin/claims/${claimId}`, { status }, { headers: { Authorization: `Bearer ${token}` } });
        // After an action, refetch all claims to get the latest status for everything
        fetchAllClaims();
    } catch (err) {
        console.error(`Failed to ${action} claim:`, err);
        alert('Action failed. Please try again.');
    }
  };

  if (loading) return <p>Loading all claim requests...</p>;

  return (
    <div>
      <h2 className="fw-bold mb-4">⚖️ Manage All Claim Requests</h2>
      <Accordion defaultActiveKey="0">
        {claims.map((claim, index) => (
          <Accordion.Item eventKey={index.toString()} key={claim.id}>
            <Accordion.Header>
              <div className="d-flex justify-content-between w-100 me-2">
                <span>Claim #{claim.id} for <strong>{claim.item.name}</strong> by {claim.student.name}</span>
                <Badge bg={claim.status === 'pending' ? 'warning' : claim.status === 'approved' ? 'success' : 'danger'}>
                  {claim.status}
                </Badge>
              </div>
            </Accordion.Header>
            <Accordion.Body>
              <Row>
                <Col md={6}>
                  <h5>Claimant Details</h5>
                  <p><strong>Name:</strong> {claim.student.name}</p>
                  <p><strong>Email:</strong> <a href={`mailto:${claim.student.email}`}>{claim.student.email}</a></p>
                  <p><strong>NIN:</strong> {claim.student.nin}</p>
                  <p><strong>Phone:</strong> {claim.student.phone || 'Not Provided'}</p>
                  <p><strong>Address:</strong> {claim.student.address || 'Not Provided'}</p>
                </Col>
                <Col md={6}>
                  <h5>Claim Information</h5>
                  <p><strong>Item Name:</strong> {claim.item.name}</p>
                  <p><strong>Item Status:</strong> {claim.item.status}</p>
                  <p className="fst-italic"><strong>Reason Provided:</strong> "{claim.reason}"</p>
                  
                  {claim.status === 'pending' && (
                      <div className="mt-4 border-top pt-3">
                          <h5>Actions</h5>
                          <Button variant="success" className="me-2" onClick={() => handleUpdateStatus(claim.id, 'approved')}>
                              <FaCheck className="me-2" />Approve Claim
                          </Button>
                          <Button variant="danger" onClick={() => handleUpdateStatus(claim.id, 'rejected')}>
                              <FaTimes className="me-2" />Reject Claim
                          </Button>
                      </div>
                  )}
                </Col>
              </Row>
            </Accordion.Body>
          </Accordion.Item>
        ))}
      </Accordion>
      {claims.length === 0 && <p className="text-muted text-center mt-4">No claims have been submitted yet.</p>}
    </div>
  );
}