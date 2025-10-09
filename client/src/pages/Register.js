// src/pages/Register.js
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import { Card, Form, Button, Alert, Image } from "react-bootstrap";
import fudLogo from "../assets/fud logo.png";

export default function Register() {
  const [name, setName] = useState("");
  const [nin, setNin] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState(""); // ✅ New state
  const [address, setAddress] = useState(""); // ✅ New state
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!/^[A-Za-z\s]+$/.test(name)) return setError("Name must contain only letters");
    if (nin && !/^\d{11}$/.test(nin)) return setError("NIN must be exactly 11 digits");

    try {
      const res = await API.post("/auth/register", { name, email, password, nin, phone, address });
      if (res.status === 201 || res.status === 200) {
        navigate("/login", { replace: true, state: { message: "Registration successful! Please log in." } });
      }
    } catch (err) {
      console.error("Register error:", err);
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="d-flex vh-100 justify-content-center align-items-center bg-light">
      <Card style={{ width: "420px" }} className="shadow-lg rounded-4 p-4">
        <div className="text-center mb-3">
          <Image src={fudLogo} alt="FUD Logo" height={80} />
          <h4 className="mt-3 fw-bold text-success">Create Student Account</h4>
          <p className="text-muted small">Federal University Dutse – Lost & Found</p>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3"><Form.Control type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required /></Form.Group>
          <Form.Group className="mb-3"><Form.Control type="text" placeholder="NIN (11-digit National ID)" value={nin} onChange={e => setNin(e.target.value)} required /></Form.Group>
          <Form.Group className="mb-3"><Form.Control type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} required /></Form.Group>
          <Form.Group className="mb-3"><Form.Control type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required /></Form.Group>
          
          {/* ✅ NEW FORM FIELDS */}
          <Form.Group className="mb-3"><Form.Control type="tel" placeholder="Phone Number (Optional)" value={phone} onChange={e => setPhone(e.target.value)} /></Form.Group>
          <Form.Group className="mb-3"><Form.Control type="text" placeholder="Hostel/Home Address (Optional)" value={address} onChange={e => setAddress(e.target.value)} /></Form.Group>

          <Button type="submit" variant="success" className="w-100 rounded-pill">Register</Button>
        </Form>
        <p className="mt-3 text-center">Already have an account? <Link to="/login" className="fw-bold text-primary">Login</Link></p>
      </Card>
    </div>
  );
}