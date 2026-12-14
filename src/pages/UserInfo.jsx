import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";

export default function UserInfo() {

  const navigate = useNavigate();
  const { user, setUser } = useUser();

  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    full_name: "",
    age: "",
    gender: "",
    phone: ""
  });

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();
    setError("");

    if (!user) {
      setError("Your session has expired. Please sign in again.");
      return;
    }

    try {

      const response = await fetch("https://ecg-backend-60i9.onrender.com/api/update-profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: user.email,
          full_name: formData.full_name,
          age: parseInt(formData.age),
          gender: formData.gender,
          phone: formData.phone
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Profile update failed");
      }

      /* Split full name */
      const nameParts = formData.full_name.trim().split(" ");

      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      /* Updated user object */
      const updatedUser = {
        ...user,
        name: formData.full_name,
        firstName: firstName,
        lastName: lastName,
        age: formData.age,
        gender: formData.gender,
        phone: formData.phone,
        is_profile_complete: true
      };

      /* Update context */
      setUser(updatedUser);

      /* Update localStorage */
      localStorage.setItem("user", JSON.stringify(updatedUser));

      /* Redirect to dashboard */
      navigate("/dashboard");

    } catch (error) {

      console.error(error);
      setError(error.message);

    }
  };

  return (
    <div className="auth auth-single">
      <main className="auth-main">
        <div className="panel auth-box" style={{ padding: 28, maxWidth: 440 }}>
          <div className="logo-plate">
            <img src="/cropped-cropped-IIHMR-Logo-03.png" alt="IIHMR Bangalore" />
          </div>
          <h1 className="auth-title">Complete your profile</h1>
          <p className="muted" style={{ marginBottom: 24 }}>We need these details before you can start.</p>

          {error && <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>{error}</div>}

          <form onSubmit={handleSubmit} className="form">
            <div className="field">
              <label className="label" htmlFor="full_name">Full name</label>
              <input id="full_name" className="input" type="text" name="full_name" autoComplete="name" required onChange={handleChange} />
            </div>

            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="age">Age</label>
                <input id="age" className="input" type="number" name="age" required onChange={handleChange} />
              </div>
              <div className="field">
                <label className="label" htmlFor="gender">Gender</label>
                <select id="gender" className="input" name="gender" required onChange={handleChange}>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label className="label" htmlFor="phone">Phone number</label>
              <input id="phone" className="input" type="tel" name="phone" autoComplete="tel" required onChange={handleChange} />
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-block">Save and continue</button>
          </form>
        </div>
      </main>
    </div>
  );
}
