import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import "./Signup.css";

const Signup = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    nic: "",
    gender: "",
    dob: "",
    address: "",
    phone: "",
    role: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!form.role) return setError("Select a role");
    if (!form.phone.match(/^07[0-9]{8}$/))
      return setError("Phone must be 10 digits (07XXXXXXXX)");
    if (form.password !== form.confirmPassword)
      return setError("Passwords do not match");

    setLoading(true);

    try {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password
      );

      await setDoc(doc(db, "users", user.uid), {
        ...form,
        createdAt: new Date(),
      });

      navigate("/");
    } catch {
      setError("Signup failed");
    }

    setLoading(false);
  };

  return (
    <div className="signup-page">
      <div className="signup-card">
        <h2>Create Account</h2>

        {error && <div className="signup-error">{error}</div>}

        <form onSubmit={handleSignup}>
          <div className="form-group">
            <label>Full Name</label>
            <div className="input-wrap">
              <span className="input-icon">👤</span>
              <input name="fullName" placeholder="Manmali Dissanayaka" onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Email</label>
            <div className="input-wrap">
              <span className="input-icon">📧</span>
              <input name="email" placeholder="manmali@gmail.com" onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>NIC / ID Number</label>
            <div className="input-wrap">
              <span className="input-icon">🆔</span>
              <input name="nic" placeholder="ID 2001" onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Phone</label>
            <div className="input-wrap">
              <span className="input-icon">📱</span>
              <input name="phone" placeholder="0704928218" onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Gender</label>
            <div className="input-wrap">
              <span className="input-icon">⚤</span>
              <select name="gender" className="signup-select" onChange={handleChange}>
                <option value="">Select Gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Date of Birth</label>
            <div className="input-wrap">
              <span className="input-icon">📅</span>
              <input type="date" name="dob" onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Address</label>
            <div className="input-wrap">
              <span className="input-icon">📍</span>
              <input name="address" placeholder="Sirisewana, Uduwara, Haliela, Badulla" onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Select Role</label>
            <div className="input-wrap">
              <span className="input-icon">👔</span>
              <select name="role" className="signup-select" onChange={handleChange}>
                <option value="">Select Role</option>
                <option>Hotel Administrator</option>
                <option>Front Desk Manager</option>
                <option>Housekeeping Supervisor</option>
                <option>Maintenance Manager</option>
                <option>Kitchen Manager</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-wrap">
              <span className="input-icon">🔒</span>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="manmali@123"
                onChange={handleChange}
              />
              <span className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? "🙈" : "👁️"}
              </span>
            </div>
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <div className="input-wrap">
              <span className="input-icon">🔒</span>
              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                placeholder="manmali@123"
                onChange={handleChange}
              />
              <span className="eye-icon" onClick={() => setShowConfirm(!showConfirm)}>
                {showConfirm ? "🙈" : "👁️"}
              </span>
            </div>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Signup;