// src/components/ItemsTable.js
import React from "react";
import { FaEdit, FaTrash, FaGavel } from "react-icons/fa";
import { Button, Tooltip, OverlayTrigger } from 'react-bootstrap';

export default function ItemsTable({ items, onEdit, onDelete, onToggleStatus, onClaim, readOnly = false }) {
  // Get the current user's role directly from localStorage.
  const userRole = localStorage.getItem('role');

  // Helper function to render action buttons based on role and item status/type
  const renderActions = (item) => {
    if (readOnly) {
      return null; // No actions in read-only mode (e.g., reports)
    }

    // --- ADMIN ACTIONS ---
    if (userRole === 'admin') {
      return (
        <>
          <Button variant="info" size="sm" className="me-2" title="Edit Item" onClick={() => onEdit(item)}>
            <FaEdit />
          </Button>
          <Button variant="danger" size="sm" title="Delete Item" onClick={() => onDelete(item.id)}>
            <FaTrash />
          </Button>
        </>
      );
    }

    // --- STUDENT ACTIONS ---
    if (userRole === 'student') {
      // ✅ 1. NEW LOGIC: A student can only claim an item if its type is 'found' AND its status is 'pending'.
      if (item.type === 'found' && item.status === 'pending') {
        return (
          <Button variant="success" size="sm" onClick={() => onClaim(item)}> {/* Changed to green ('success') */}
            <FaGavel className="me-1" /> Claim This Item
          </Button>
        );
      }
      
      // ✅ 2. NEW LOGIC: If the item is 'missing', the button is disabled and red.
      if (item.type === 'missing') {
        // Use OverlayTrigger and Tooltip to explain why the button is disabled
        return (
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip id={`tooltip-${item.id}`}>This item is reported as missing, not found. It cannot be claimed yet.</Tooltip>}
          >
            <span className="d-inline-block">
              <Button variant="danger" size="sm" disabled style={{ pointerEvents: 'none' }}>
                Cannot Claim
              </Button>
            </span>
          </OverlayTrigger>
        );
      }

      // If the item is 'found' but already claimed/resolved, show a simple message.
      return <span className="text-muted small">Unavailable</span>;
    }

    return null;
  };

  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover shadow-sm">
        <thead className="table-dark">
          <tr>
            <th>ID</th>
            <th>Image</th>
            <th>Name</th>
            <th>Type</th> {/* Moved Type column for better visibility */}
            <th>Description</th>
            <th>Location</th>
            <th>Date Lost</th>
            <th>Status</th>
            <th>Uploader</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items && items.length > 0 ? (
            items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>
                  {item.image ? (
                    <img
                      src={`http://localhost:5000/uploads/${item.image}`}
                      alt={item.name}
                      style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: '5px' }}
                    />
                  ) : ( "No Image" )}
                </td>
                <td>{item.name}</td>
                {/* ✅ Type column is now more prominent */}
                <td>
                  <span className={`badge bg-${item.type === 'found' ? 'success' : 'danger'}`}>
                    {item.type}
                  </span>
                </td>
                <td>{item.description}</td>
                <td>{item.location}</td>
                <td>{new Date(item.dateLost).toLocaleDateString()}</td>
                <td>
                  {userRole === 'admin' && !readOnly ? (
                    <Button
                      size="sm"
                      variant={
                        item.status === "pending" ? "warning"
                        : item.status === "approved" ? "success"
                        : "secondary"
                      }
                      onClick={() => onToggleStatus(item)}
                    >
                      {item.status}
                    </Button>
                  ) : (
                    <span className={`badge bg-${
                        item.status === "pending" ? "warning"
                        : item.status === "approved" ? "success"
                        : "secondary"
                    }`}>{item.status}</span>
                  )}
                </td>
                <td>{item.uploader?.name || "N/A"}</td>
                <td>
                  {renderActions(item)}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="10" className="text-center p-4">
                No items found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}