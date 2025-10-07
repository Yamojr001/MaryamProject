// src/components/SearchTabs.js
import React, { useState, useEffect } from "react";
import API from "../services/api";
import ItemsTable from "./ItemsTable";
import { FaSearch } from "react-icons/fa";

export default function SearchTabs() {
  // State for search results
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // State for filter controls
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

  const token = localStorage.getItem("token");

  // This effect runs whenever a filter changes
  useEffect(() => {
    const performSearch = async () => {
      // Don't search on initial load if no filters are set
      if (!searchTerm && !category && !status) {
          setItems([]); // Clear results if filters are cleared
          return;
      }

      setLoading(true);
      try {
        // Build the query string for the API
        const params = new URLSearchParams({
          q: searchTerm,
          category: category,
          status: status,
        }).toString();
        
        console.log(`[API SEARCH] Searching with params: ${params}`);
        const res = await API.get(`/search/filter?${params}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setItems(res.data);
        console.log(`[API SEARCH] Found ${res.data.length} items.`);

      } catch (err) {
        console.error("❌ Failed to perform search", err);
      } finally {
        setLoading(false);
      }
    };
    
    // Debounce the search to avoid too many API calls while typing
    const timer = setTimeout(() => {
      performSearch();
    }, 500); // Wait 500ms after user stops typing

    return () => clearTimeout(timer); // Cleanup timer

  }, [searchTerm, category, status, token]); // Re-run effect when any of these change

  return (
    <div>
      <h2 className="fw-bold mb-4">🔍 Advanced Item Search</h2>
      
      {/* Filter Controls UI */}
      <div className="card shadow-sm p-3 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-6">
            <label className="form-label">Search Term</label>
            <div className="input-group">
                <span className="input-group-text"><FaSearch /></span>
                <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., iPhone, black wallet, library..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
          </div>
          <div className="col-md-3">
            <label className="form-label">Category</label>
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              <option value="electronics">Electronics</option>
              <option value="clothing">Clothing</option>
              <option value="books">Books & Stationery</option>
              <option value="personal items">Personal Items</option>
              <option value="other">Other</option>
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
        </div>
      </div>

      {/* Results Table */}
      {loading ? <p>Searching...</p> : <ItemsTable items={items} readOnly />}
    </div>
  );
}