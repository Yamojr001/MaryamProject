// src/components/SearchTabs.js
import React, { useState, useEffect } from "react";
import API from "../services/api";
import ItemsTable from "./ItemsTable";
import { FaSearch } from "react-icons/fa";

export default function SearchTabs() {
  // State for search results
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    const areFiltersActive = () => {
      return searchTerm || category || status || (startDate && endDate);
    };

    const performSearch = async () => {
      if (!areFiltersActive()) {
        setItems([]);
        setHasSearched(false);
        return;
      }

      setLoading(true);
      setHasSearched(true);
      try {
        const params = new URLSearchParams({
          q: searchTerm,
          category: category,
          status: status,
          startDate: startDate,
          endDate: endDate,
        }).toString();
        
        console.log(`[API SEARCH DEBUG] Searching with params: /search/filter?${params}`);
        
        const res = await API.get(`/search/filter?${params}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setItems(res.data);
        console.log(`[API SEARCH DEBUG] Found ${res.data.length} items.`);

      } catch (err) {
        console.error("❌ Failed to perform search", err);
      } finally {
        setLoading(false);
      }
    };
    
    const timer = setTimeout(() => {
      performSearch();
    }, 500);

    return () => clearTimeout(timer);

  }, [searchTerm, category, status, startDate, endDate, token]);

  return (
    <div>
      <h2 className="fw-bold mb-4">🔍 Advanced Item Search</h2>
      
      <div className="card shadow-sm p-3 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-12">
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
          
          <div className="col-md-4">
            <label className="form-label">Category</label>
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
              <option value="Books & Stationery">Books & Stationery</option>
              <option value="Personal Items">Personal Items</option>
              <option value="Identification">Identification</option>
              <option value="Jewelry & Accessories">Jewelry & Accessories</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label">Status</label>
            <select className="form-select" value={status} onChange={e => setStatus(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="claimed">Claimed</option>
            </select>
          </div>
          
          <div className="col-md-4">
            <div className="row g-2">
                <div className="col-6">
                    <label className="form-label">From Date</label>
                    <input 
                        type="date" 
                        className="form-control" 
                        value={startDate} 
                        onChange={e => setStartDate(e.target.value)}
                    />
                </div>
                <div className="col-6">
                    <label className="form-label">To Date</label>
                    <input 
                        type="date" 
                        className="form-control" 
                        value={endDate} 
                        onChange={e => setEndDate(e.target.value)}
                    />
                </div>
            </div>
          </div>
        </div>
      </div>

      <h4 className="fw-bold mb-3">Search Results</h4>
      {loading ? (
        <p>⏳ Searching...</p>
      ) : hasSearched && items.length === 0 ? (
        <div className="card p-4 text-center">
            <p className="text-muted mb-0">No items found matching your criteria.</p>
        </div>
      ) : (
        <ItemsTable items={items} readOnly />
      )}
    </div>
  );
}