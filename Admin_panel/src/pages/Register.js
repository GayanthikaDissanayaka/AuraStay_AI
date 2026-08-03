import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Register.css";
import { auth, db } from "../firebase/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { uploadImage } from "../cloudinary/uploadImage";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    hotelName: "",
    email: "",
    phone: "",
    city: "",
    country: "",
    adminName: "",
    adminEmail: "",
    password: "",
    confirmPassword: "",
    hotelType: "MidScale",
    totalRooms: "",
    description: "",
    minPrice: "",
    maxPrice: "",
    amenities: [],
    agreeTerms: false,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState("");
  const [customAmenity, setCustomAmenity] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Show/hide password toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const MAX_IMAGES = 6;
  const MIN_IMAGES = 3;

  const commonAmenities = [
    { name: "Free WiFi", icon: "📶", category: "Basic" },
    { name: "Restaurant", icon: "🍽️", category: "Dining" },
    { name: "Swimming Pool", icon: "🏊", category: "Recreation" },
    { name: "Free Parking", icon: "🅿️", category: "Basic" },
    { name: "Room Service", icon: "🛎️", category: "Service" },
    { name: "Air Conditioning", icon: "❄️", category: "Basic" },
    { name: "24/7 Reception", icon: "🕐", category: "Service" },
    { name: "Breakfast Included", icon: "🍳", category: "Dining" },
    { name: "Laundry Service", icon: "👕", category: "Service" },
    { name: "Luggage Storage", icon: "🧳", category: "Service" },
    { name: "TV in Rooms", icon: "📺", category: "Basic" },
    { name: "Hot Water", icon: "🚿", category: "Basic" },
    { name: "Elevator", icon: "🛗", category: "Accessibility" },
    { name: "Family Rooms", icon: "👨‍👩‍👧‍👦", category: "Family" },
    { name: "Non-Smoking Rooms", icon: "🚭", category: "Basic" },
    { name: "Daily Housekeeping", icon: "🧹", category: "Service" },
    { name: "Tour Desk", icon: "🗺️", category: "Service" },
    { name: "Airport Shuttle", icon: "🚌", category: "Transport" },
    { name: "Concierge Service", icon: "🎫", category: "Service" },
    { name: "Business Center", icon: "💼", category: "Business" },
    { name: "Meeting Rooms", icon: "📊", category: "Business" },
    { name: "Tea/Coffee Maker", icon: "☕", category: "Basic" },
    { name: "Mini Fridge", icon: "🧊", category: "Basic" },
    { name: "Safe Deposit Box", icon: "🔐", category: "Security" },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
    setError("");
  };

  const handleAmenityToggle = (amenityName) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenityName)
        ? prev.amenities.filter((a) => a !== amenityName)
        : [...prev.amenities, amenityName],
    }));
  };

  const addCustomAmenity = () => {
    if (customAmenity.trim() && !formData.amenities.includes(customAmenity.trim())) {
      setFormData((prev) => ({
        ...prev,
        amenities: [...prev.amenities, customAmenity.trim()],
      }));
      setCustomAmenity("");
    }
  };

  const removeCustomAmenity = (amenity) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.filter((a) => a !== amenity),
    }));
  };

  const getAmenityIcon = (amenityName) => {
    const found = commonAmenities.find((a) => a.name === amenityName);
    return found ? found.icon : "✨";
  };

  const filteredAmenities = commonAmenities.filter((amenity) =>
    amenity.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedAmenities = filteredAmenities.reduce((groups, amenity) => {
    if (!groups[amenity.category]) groups[amenity.category] = [];
    groups[amenity.category].push(amenity);
    return groups;
  }, {});

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    const combined = [...selectedImages, ...files];
    if (combined.length > MAX_IMAGES) {
      setError(`You can upload a maximum of ${MAX_IMAGES} photos.`);
      return;
    }
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setSelectedImages(combined);
    setImagePreviews((prev) => [...prev, ...newPreviews]);
    setError("");
  };

  const removeImage = (index) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Upload function with error handling
  const uploadImagesToStorage = async (userId) => {
    const uploadedUrls = [];
    let uploadError = null;

    for (let i = 0; i < selectedImages.length; i++) {
  const file = selectedImages[i];
  try {

    const url = await uploadImage(file);

    uploadedUrls.push(url);

  } catch (err) {

    console.error(`Failed to upload image ${i + 1}:`, err);

    uploadError = err;

  }
}

    if (uploadError && uploadedUrls.length === 0) {
      throw new Error("All photos failed to upload. Please check your storage rules or try smaller images.");
    }

    return uploadedUrls;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setDebugInfo("");

    const { password, confirmPassword, agreeTerms, hotelName, email, totalRooms } = formData;

    if (!agreeTerms) {
      setError("Please accept the Terms & Conditions");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (!hotelName) {
      setError("Please enter hotel name");
      return;
    }
    if (!email) {
      setError("Please enter hotel email");
      return;
    }
    if (!totalRooms || totalRooms < 1) {
      setError("Please enter valid number of rooms");
      return;
    }
    if (selectedImages.length < MIN_IMAGES) {
      setDebugInfo("⚠️ Less than 3 images uploaded. Hotel will use placeholder images.");
    }

    setLoading(true);
    setDebugInfo("Starting registration...");

    try {
      // STEP 1: CREATE ACCOUNT
      setDebugInfo((prev) => prev + "\n✓ Creating user account...");
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, password);
      const user = userCredential.user;
      setDebugInfo((prev) => prev + `\n✓ User created: ${user.uid}`);
      setSuccess("✅ Account created!");

      // STEP 2: UPLOAD PHOTOS (if any)
      let imageUrls = [];
      if (selectedImages.length > 0) {
        setDebugInfo((prev) => prev + "\n✓ Uploading hotel photos...");
        setUploadingImages(true);
        try {
          imageUrls = await uploadImagesToStorage(user.uid);
          setDebugInfo((prev) => prev + `\n✓ ${imageUrls.length} photos uploaded successfully.`);
        } catch (uploadErr) {
          setDebugInfo((prev) => prev + `\n⚠️ ${uploadErr.message}`);
          imageUrls = [];
        }
        setUploadingImages(false);
      } else {
        setDebugInfo((prev) => prev + "\n⚠️ No photos selected – will use placeholder.");
      }

      // STEP 3: SAVE TO FIRESTORE
      const minPriceNum = parseFloat(formData.minPrice) || 2500;
      const maxPriceNum = parseFloat(formData.maxPrice) || 5500;
      const totalRoomsNum = parseInt(totalRooms);

      const hotelData = {
        id: user.uid,
        name: formData.hotelName,
        location: `${formData.city || "City"}, ${formData.country || "Sri Lanka"}`,
        city: formData.city || "City",
        country: formData.country || "Sri Lanka",
        description: formData.description || "A comfortable mid-range hotel.",
        totalRooms: totalRoomsNum,
        availableRooms: Math.floor(totalRoomsNum * 0.7),
        minPrice: minPriceNum,
        maxPrice: maxPriceNum,
        rating: 4.2,
        amenities: formData.amenities.length > 0 ? formData.amenities : ["Free WiFi", "Breakfast Included"],
        currency: "LKR",
        hotelType: formData.hotelType,
        adminName: formData.adminName || "Admin",
        adminEmail: formData.adminEmail || formData.email,
        phone: formData.phone || "Not provided",
        status: "active",
        category: "Mid-Range",
        createdAt: serverTimestamp(),
        role: "hotel_admin",
        images: imageUrls,
        image: imageUrls.length > 0 ? imageUrls[0] : "",
      };

      setDebugInfo((prev) => prev + "\n✓ Saving to database...");
      console.log("📤 Saving hotel data:", hotelData);

      await setDoc(doc(db, "hotels", user.uid), hotelData);
      console.log("✅ Hotel document created in Firestore!");

      setDebugInfo((prev) => prev + "\n✓ Registration complete!");
      setSuccess("🎉 Account and hotel registered successfully! Redirecting to dashboard...");
      setTimeout(() => navigate("/dashboard"), 2000);
    } catch (err) {
      console.error("❌ FULL ERROR:", err);
      setDebugInfo((prev) => prev + `\n❌ Error: ${err.message}`);
      if (err.code === "permission-denied") {
        setError("Firestore permission denied. Please check your security rules.");
      } else if (err.code === "auth/email-already-in-use") {
        setError(
          <>
            Email already registered.{" "}
            <button
              className="link"
              onClick={() => navigate("/")}
              style={{ background: "none", border: "none", color: "#007bff", cursor: "pointer", textDecoration: "underline" }}
            >
              Login here
            </button>
          </>
        );
      } else {
        setError("Registration failed: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <button className="back-button" onClick={() => navigate("/")}>← Back to Login</button>
        <div className="register-header">
          <h1>🏨 Register Your Hotel</h1>
          <p>Join Aura Stay - Perfect for medium-range hotels in Sri Lanka</p>
        </div>

        {error && <div className="error-message">⚠️ {error}</div>}
        {success && <div className="success-message">✅ {success}</div>}

        {debugInfo && (
          <div className="debug-info">
            <strong>🔍 Debug Information:</strong>
            <pre>{debugInfo}</pre>
          </div>
        )}

        <form onSubmit={handleSubmit} className="register-form">
          {/* Hotel Information */}
          <div className="form-section">
            <h3>📋 Hotel Information</h3>
            <div className="form-row">
              <div className="input-group">
                <label className="input-label">Hotel Name *</label>
                <input name="hotelName" placeholder="e.g., Sunrise Comfort Inn" value={formData.hotelName} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label className="input-label">Hotel Email *</label>
                <input name="email" type="email" placeholder="hotel@example.com" value={formData.email} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-row">
              <div className="input-group">
                <label className="input-label">Phone Number *</label>
                <input name="phone" placeholder="+94 XX XXX XXXX" value={formData.phone} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label className="input-label">City *</label>
                <input name="city" placeholder="e.g., Kandy" value={formData.city} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-row">
              <div className="input-group">
                <label className="input-label">Country *</label>
                <input name="country" placeholder="Sri Lanka" value={formData.country} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label className="input-label">Hotel Type *</label>
                <select name="hotelType" value={formData.hotelType} onChange={handleChange}>
                  <option value="MidScale">🏨 Mid-Scale Hotel</option>
                  <option value="Comfort">😊 Comfort Hotel</option>
                  <option value="BusinessLodge">💼 Business Lodge</option>
                  <option value="FamilyInn">👨‍👩‍👧‍👦 Family Inn</option>
                  <option value="CityHotel">🏙️ City Hotel</option>
                  <option value="Express">⚡ Express Hotel</option>
                  <option value="GardenHotel">🌿 Garden Hotel</option>
                  <option value="LakeView">🌅 Lake View Hotel</option>
                  <option value="MountainInn">⛰️ Mountain Inn</option>
                  <option value="EcoLodge">🍃 Eco Lodge</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="input-group">
                <label className="input-label">Total Rooms * (10-80 rooms)</label>
                <input name="totalRooms" type="number" placeholder="e.g., 25" value={formData.totalRooms} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label className="input-label">Min Price (LKR)</label>
                <input name="minPrice" type="number" placeholder="e.g., 2500" value={formData.minPrice} onChange={handleChange} />
              </div>
              <div className="input-group">
                <label className="input-label">Max Price (LKR)</label>
                <input name="maxPrice" type="number" placeholder="e.g., 5500" value={formData.maxPrice} onChange={handleChange} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Hotel Description</label>
              <textarea name="description" placeholder="Describe your hotel..." value={formData.description} onChange={handleChange} rows="4" />
            </div>
          </div>

          {/* Hotel Photos */}
          <div className="form-section">
            <h3>📸 Hotel Photos</h3>
            <p>Upload 3–6 photos (optional – you can add later)</p>
            <input type="file" accept="image/*" multiple onChange={handleImageSelect} disabled={selectedImages.length >= MAX_IMAGES} />
            <div className="photo-previews-grid">
              {imagePreviews.map((src, index) => (
                <div key={index} className="photo-preview-item">
                  <img src={src} alt={`Hotel photo ${index + 1}`} width="100" />
                  <button type="button" onClick={() => removeImage(index)}>×</button>
                </div>
              ))}
            </div>
            <p>{selectedImages.length} / {MAX_IMAGES} photos selected</p>
          </div>

          {/* ✨ AMENITIES & SERVICES - Full Feature */}
          <div className="form-section amenities-section">
            <h3>✨ Amenities & Services</h3>
            <p className="amenities-subtitle">Select the amenities your hotel offers (Essential for medium-range hotels)</p>

            <div className="amenities-search">
              <input
                type="text"
                placeholder="🔍 Search amenities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="amenities-categories">
              {Object.keys(groupedAmenities).map((category) => (
                <div key={category} className="amenity-category">
                  <h4 className="category-title">{category}</h4>
                  <div className="amenities-grid">
                    {groupedAmenities[category].map((amenity) => (
                      <label
                        key={amenity.name}
                        className={`amenity-card ${formData.amenities.includes(amenity.name) ? "selected" : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={formData.amenities.includes(amenity.name)}
                          onChange={() => handleAmenityToggle(amenity.name)}
                          hidden
                        />
                        <span className="amenity-icon">{amenity.icon}</span>
                        <span className="amenity-name">{amenity.name}</span>
                        {formData.amenities.includes(amenity.name) && (
                          <span className="check-mark">✓</span>
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="custom-amenity-section">
              <h4 className="category-title">➕ Add Custom Amenity</h4>
              <div className="custom-amenity-input">
                <input
                  type="text"
                  placeholder="e.g., Rooftop Terrace, BBQ Area, Game Room..."
                  value={customAmenity}
                  onChange={(e) => setCustomAmenity(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addCustomAmenity()}
                />
                <button type="button" onClick={addCustomAmenity} className="add-amenity-btn">
                  + Add
                </button>
              </div>
            </div>

            {formData.amenities.length > 0 && (
              <div className="selected-amenities-section">
                <h4 className="category-title">✅ Selected Amenities ({formData.amenities.length})</h4>
                <div className="selected-amenities-list">
                  {formData.amenities.map((amenity) => (
                    <div key={amenity} className="selected-amenity-tag">
                      <span className="tag-icon">{getAmenityIcon(amenity)}</span>
                      <span className="tag-name">{amenity}</span>
                      <button
                        type="button"
                        className="remove-tag"
                        onClick={() => removeCustomAmenity(amenity)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="amenities-stats">
              <div className="stat-badge">
                <span className="stat-number">{formData.amenities.length}</span>
                <span className="stat-label">Amenities Selected</span>
              </div>
              <div className="stat-badge">
                <span className="stat-number">{commonAmenities.length}</span>
                <span className="stat-label">Available Options</span>
              </div>
            </div>
          </div>

          {/* Admin */}
          <div className="form-section">
            <h3>👤 Administrator Details</h3>
            <div className="form-row">
              <div className="input-group">
                <label className="input-label">Admin Name *</label>
                <input name="adminName" placeholder="Full name" value={formData.adminName} onChange={handleChange} />
              </div>
              <div className="input-group">
                <label className="input-label">Admin Email</label>
                <input name="adminEmail" type="email" placeholder="admin@example.com" value={formData.adminEmail} onChange={handleChange} />
              </div>
            </div>
          </div>

          {/* 🔒 Security with Show Password Toggles */}
          <div className="form-section">
            <h3>🔒 Security</h3>
            <div className="form-row">
              <div className="input-group" style={{ position: "relative" }}>
                <label className="input-label">Password * (min 6 chars)</label>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  style={{ paddingRight: "40px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "38px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "18px",
                    padding: "5px",
                  }}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
              <div className="input-group" style={{ position: "relative" }}>
                <label className="input-label">Confirm Password *</label>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  style={{ paddingRight: "40px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "38px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "18px",
                    padding: "5px",
                  }}
                >
                  {showConfirmPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>
            <label className="checkbox-label">
              <input type="checkbox" name="agreeTerms" checked={formData.agreeTerms} onChange={handleChange} />
              <span>I agree to the Terms & Conditions</span>
            </label>
          </div>

          <button type="submit" className="register-btn" disabled={loading}>
            {uploadingImages ? "📸 Uploading photos..." : loading ? "⏳ Registering..." : "🏨 Register Hotel"}
          </button>
        </form>

        <div className="login-prompt">
          <p>Already have an account? <button className="login-link" onClick={() => navigate("/")}>Sign In</button></p>
        </div>
      </div>
    </div>
  );
};

export default Register;