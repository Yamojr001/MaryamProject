
import React, { useState, useMemo } from 'react';
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; // ✅ FIX: Import autoTable as a function
import * as XLSX from 'xlsx';
import { Button, Dropdown } from 'react-bootstrap';
import ItemsTable from './ItemsTable';
import { FaFileCsv, FaFilePdf, FaFileExcel, FaBroom, FaDownload } from 'react-icons/fa';

export default function ReportsTab({ items }) {
  console.log('[ReportsTab DEBUG] Component rendered with', items.length, 'total items.');

  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredItems = useMemo(() => {
    if (!searchTerm && !category && !status && !startDate && !endDate) {
      return items;
    }
    
    console.log('[ReportsTab DEBUG] Applying filters...');
    return items.filter(item => {
      const itemDate = new Date(item.dateLost);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && end && (itemDate < start || itemDate > end)) return false;
      if (status && item.status !== status) return false;
      if (category && item.category !== category) return false;
      if (searchTerm && !`${item.name} ${item.description} ${item.location}`.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      
      return true;
    });
  }, [items, searchTerm, category, status, startDate, endDate]);
  
  const clearFilters = () => {
    setSearchTerm('');
    setCategory('');
    setStatus('');
    setStartDate('');
    setEndDate('');
    console.log('[ReportsTab DEBUG] All filters cleared.');
  };

  const getExportData = (dataToExport) => {
    return dataToExport.map(item => ({
      ID: item.id,
      Name: item.name,
      Category: item.category,
      Status: item.status,
      Type: item.type,
      Location: item.location,
      'Date Lost': new Date(item.dateLost).toLocaleDateString(),
      Uploader: item.uploader?.name || 'N/A',
      'Uploader Email': item.uploader?.email || 'N/A',
    }));
  };
  
  const csvHeaders = [
    { label: "ID", key: "ID" },
    { label: "Name", key: "Name" },
    { label: "Category", key: "Category" },
    { label: "Status", key: "Status" },
    { label: "Type", key: "Type" },
    { label: "Location", key: "Location" },
    { label: "Date Lost", key: "Date Lost" },
    { label: "Uploader", key: "Uploader" },
    { label: "Uploader Email", key: "Uploader Email" },
  ];

  const generatePDF = (dataToExport, title) => {
    console.log(`[Export DEBUG] Generating PDF: "${title}" for`, dataToExport.length, 'items.');
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.text(title, 14, 15);
    
    autoTable(doc, {
      head: [['ID', 'Name', 'Category', 'Status', 'Location', 'Date Lost', 'Uploader']],
      body: dataToExport.map(item => [
        item.id,
        item.name,
        item.category,
        item.status,
        item.location,
        new Date(item.dateLost).toLocaleDateString(),
        item.uploader?.name || 'N/A',
      ]),
      startY: 20,
    });
    
    doc.save(`${title.toLowerCase().replace(/ /g, '-')}.pdf`);
  };

  const generateExcel = (dataToExport, title) => {
    console.log(`[Export DEBUG] Generating Excel: "${title}" for`, dataToExport.length, 'items.');
    const data = getExportData(dataToExport);
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Items Report");
    XLSX.writeFile(workbook, `${title.toLowerCase().replace(/ /g, '-')}.xlsx`);
  };

  return (
    <div>
      <h2 className="fw-bold mb-4">📄 Generate Reports</h2>
      
      <div className="card shadow-sm p-3 mb-4">
        <div className="row g-3">
          <div className="col-md-12 d-flex justify-content-between align-items-center">
             <input type="text" className="form-control w-50" placeholder="Search by name, description, location..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
             <div>
                <Button variant="outline-secondary" onClick={clearFilters} className="me-2">
                    <FaBroom className="me-2" /> Clear Filters
                </Button>
                <Dropdown>
                  <Dropdown.Toggle variant="success" id="export-all-dropdown">
                    <FaDownload className="me-2" /> Export Full Report ({items.length} items)
                  </Dropdown.Toggle>
                  <Dropdown.Menu>
                    <Dropdown.Item as="div"><FaFileCsv className="me-2" /><CSVLink data={getExportData(items)} headers={csvHeaders} filename={"full-report.csv"} className="text-decoration-none text-dark">Export as CSV</CSVLink></Dropdown.Item>
                    <Dropdown.Item onClick={() => generatePDF(items, "Full Items Report")}><FaFilePdf className="me-2" /> Export as PDF</Dropdown.Item>
                    <Dropdown.Item onClick={() => generateExcel(items, "Full Items Report")}><FaFileExcel className="me-2" /> Export as Excel</Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
             </div>
          </div>
          <div className="col-md-3">
            <label className="form-label">Category</label>
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
              <option value="Books & Stationery">Books & Stationery</option>
              <option value="Personal Items">Personal Items</option>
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

      <div className="card shadow-sm p-3 mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            Previewing <span className="fw-bold text-primary">{filteredItems.length}</span> items
          </h5>
          <Dropdown>
            <Dropdown.Toggle variant="success" id="export-filtered-dropdown" disabled={filteredItems.length === 0}>
              Export Filtered Report
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item as="div"><FaFileCsv className="me-2" /><CSVLink data={getExportData(filteredItems)} headers={csvHeaders} filename={"filtered-report.csv"} className="text-decoration-none text-dark">Export as CSV</CSVLink></Dropdown.Item>
              <Dropdown.Item onClick={() => generatePDF(filteredItems, "Filtered Items Report")}><FaFilePdf className="me-2" /> Export as PDF</Dropdown.Item>
              <Dropdown.Item onClick={() => generateExcel(filteredItems, "Filtered Items Report")}><FaFileExcel className="me-2" /> Export as Excel</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
        <hr />
        <ItemsTable items={filteredItems} readOnly={true} />
      </div>
    </div>
  );
}