import React, { useState, useContext } from "react";
import { FirebaseContext } from "../Firebase";

function RegisterPage({ goToLogin, goToHome }) {
  const firebase = useContext(FirebaseContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isValidEmail = (value) => /^\S+@\S+\.\S+$/.test(value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim() || !password || !confirmPassword) {
      setError("Please fill out all fields.");
      return;
    }

    if (!isValidEmail(email.trim())) {
      setError("Enter a valid email.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // First check database connectivity before creating Firebase account
    setError("");
    setSuccess("Checking database connection...");

    try {
      const healthCheck = await fetch("/api/auth/health", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!healthCheck.ok) {
        setError("Database connection failed. Please try again later.");
        setSuccess("");
        return;
      }
    } catch (err) {
      setError("Unable to connect to database. Please try again later.");
      setSuccess("");
      return;
    }

    setSuccess("Creating account...");

    firebase
      .doCreateUserWithEmailAndPassword(email.trim(), password)
      .then(async (userCredential) => {
        // Get Firebase UID and call backend to save user to database
        const firebase_uid = userCredential.user.uid;
        
        try {
          const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ firebase_uid, email: email.trim() }),
          });

          const data = await response.json();
          if (!data.success) {
            setError("Error saving user to database: " + data.error);
            return;
          }

          // Store user info in localStorage
          localStorage.setItem("user_id", data.user_id);
          localStorage.setItem("firebase_uid", firebase_uid);
          localStorage.setItem("email", email.trim());

          setSuccess("Account created!");
          setEmail("");
          setPassword("");
          setConfirmPassword("");

          setTimeout(() => {
            goToLogin();
          }, 1000);
        } catch (err) {
          setError("Error communicating with server: " + err.message);
        }
      })
      .catch((err) => {
        if (err.code === "auth/email-already-in-use") {
          setError("This email is already registered.");
        } else if (err.code === "auth/invalid-email") {
          setError("Enter a valid email.");
        } else if (err.code === "auth/weak-password") {
          setError("Password must be at least 6 characters.");
        } else if (err.code === "auth/operation-not-allowed") {
          setError("Email/password sign-in is not enabled in Firebase.");
        } else {
          setError(err.message || "Failed to create account.");
        }
      });
  };

  const pageStyle = {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #f7f7f7, #ececec)",
    padding: 20,
  };

  const cardStyle = {
    width: "100%",
    maxWidth: 420,
    background: "white",
    borderRadius: 14,
    padding: 24,
    boxShadow: "0 10px 30px rgba(0,0,0,0.10)",
    border: "1px solid #eee",
  };

  const titleStyle = {
    margin: 0,
    fontSize: 28,
    fontWeight: 700,
    letterSpacing: "-0.5px",
  };

  const subtitleStyle = {
    marginTop: 6,
    marginBottom: 18,
    color: "#555",
    fontSize: 14,
  };

  const labelStyle = {
    display: "block",
    fontSize: 13,
    fontWeight: 600,
    color: "#333",
    marginBottom: 6,
  };

  const inputStyle = {
    width: "94%",
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #ccc",
    outline: "none",
    fontSize: 14,
  };

  const buttonStyle = {
    width: "100%",
    padding: "11px 12px",
    borderRadius: 10,
    border: "none",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
  };

  const primaryBtn = {
    ...buttonStyle,
    background: "#3C6571",
    color: "white",
    marginTop: 6,
  };

  const secondaryBtn = {
    ...buttonStyle,
    background: "white",
    color: "#3C6571",
    border: "1px solid #3C6571",
    marginTop: 10,
  };

  const errorStyle = {
    background: "#ffe6e6",
    color: "#8a1f1f",
    padding: "10px 12px",
    borderRadius: 10,
    marginBottom: 14,
    border: "1px solid #ffb3b3",
    fontSize: 14,
  };

  const successStyle = {
    background: "#e9f7ef",
    color: "#1f6b3a",
    padding: "10px 12px",
    borderRadius: 10,
    marginBottom: 14,
    border: "1px solid #bfe5cd",
    fontSize: 14,
  };

  const dividerStyle = {
    marginTop: 14,
    marginBottom: 10,
    display: "flex",
    alignItems: "center",
    gap: 10,
    color: "#777",
    fontSize: 12,
  };

  const lineStyle = {
    flex: 1,
    height: 1,
    background: "#e5e5e5",
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h1 style={titleStyle}>Create Account</h1>
        <p style={subtitleStyle}>Make an account to save your trips and preferences.</p>

        {error && <div style={errorStyle}>{error}</div>}
        {success && <div style={successStyle}>{success}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Email</label>
            <input
              type="text"
              value={email}
              placeholder="you@example.com"
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              value={password}
              placeholder="Create a password"
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              placeholder="Re-enter password"
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={inputStyle}
            />
          </div>

          <button type="submit" style={primaryBtn}>
            Create Account
          </button>
        </form>

        <div style={dividerStyle}>
          <div style={lineStyle} />
          <span>OR</span>
          <div style={lineStyle} />
        </div>

        <button type="button" style={secondaryBtn} onClick={goToLogin}>
          Already have an account? Log In
        </button>

        <button type="button" style={secondaryBtn} onClick={goToHome}>
          Return to Home Page
        </button>
      </div>
    </div>
  );
}

export default RegisterPage;