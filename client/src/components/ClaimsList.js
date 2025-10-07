// src/components/ClaimsList.js
import React from "react";

// ✅ 1. Component now accepts `claims` as a prop from its parent dashboard.
export default function ClaimsList({ claims }) {
  // ✅ 2. [DEBUG CODE] This log will fire every time the parent component passes new or updated data.
  console.log('[Render DEBUG] ClaimsList component rendered with claims prop:', claims);

  // ✅ 3. The useEffect and loading state have been REMOVED.
  //    The parent dashboard now controls the loading state. We just check if the prop is ready.
  if (!claims) {
    return <p>⏳ Loading claims...</p>;
  }

  return (
    <div>
      <h2 className="fw-bold mb-4">📑 My Claims</h2>
      {claims.length === 0 ? (
        <div className="card shadow-sm p-4 text-center">
          <p className="text-muted mb-0">You have not submitted any claims yet.</p>
        </div>
      ) : (
        <div className="row g-3">
          {claims.map((claim) => (
            <div className="col-md-4" key={claim.id}>
              <div className="card shadow-sm h-100">
                <div className="card-header bg-light fw-bold">
                  {claim.item?.name || "Unknown Item"}
                </div>
                <div className="card-body">
                  <p className="card-text small fst-italic">"{claim.reason}"</p>
                  <span
                    className={`badge ${
                      claim.status === "pending"
                        ? "bg-warning text-dark"
                        : claim.status === "approved"
                        ? "bg-success"
                        : "bg-danger"
                    }`}
                  >
                    Status: {claim.status}
                  </span>
                </div>
                <div className="card-footer small text-muted">
                  Submitted on: {new Date(claim.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}