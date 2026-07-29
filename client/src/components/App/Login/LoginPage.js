import React, { useState, useContext } from "react";
import { FirebaseContext } from "../Firebase";

function LoginPage({ goToRegister, goToHome }) {
  const firebase = useContext(FirebaseContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    // Check database connectivity before attempting login
    setStatus("Checking database connection...");
    setError("");

    fetch("/api/auth/health", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
    .then(response => {
      if (!response.ok) {
        setError("Database connection failed. Please try again later.");
        setStatus("");
        return;
      }
      setStatus("");
      return performLogin();
    })
    .catch(err => {
      setError("Unable to connect to database. Please try again later.");
      setStatus("");
    });
  };

  const performLogin = () => {
    firebase
      .doSignInWithEmailAndPassword(email.trim(), password)
      .then(async (userCredential) => {
        // Get Firebase UID and call backend to retrieve user from database
        const firebase_uid = userCredential.user.uid;

        try {
          const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ firebase_uid }),
          });

          const data = await response.json();
          if (!data.success) {
            setError("Error: " + data.error);
            setStatus("");
            return;
          }

          // Store user info in localStorage
          localStorage.setItem("user_id", data.user.id);
          localStorage.setItem("firebase_uid", firebase_uid);
          localStorage.setItem("email", data.user.email);

          setEmail("");
          setPassword("");
          setStatus("");
          goToHome();
        } catch (err) {
          setError("Error communicating with server: " + err.message);
        }
      })
      .catch((err) => {
        setStatus("");
        if (
          err.code === "auth/invalid-credential" ||
          err.code === "auth/user-not-found" ||
          err.code === "auth/wrong-password"
        ) {
          setError("Invalid email or password.");
        } else if (err.code === "auth/invalid-email") {
          setError("Enter a valid email.");
        } else {
          setError(err.message || "Failed to log in.");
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
    marginBottom: 6,
  };

  const inputStyle = {
    width: "94%",
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #ccc",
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
        <h1 style={titleStyle}>Welcome Back</h1>
        <p style={subtitleStyle}>Log in to continue your journey.</p>

        {error && <div style={errorStyle}>{error}</div>}
        {!error && status && (
          <div style={{ ...errorStyle, background: "#eef6ff", color: "#0f4c8f", border: "1px solid #b8d3f2" }}>
            {status}
          </div>
        )}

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
              placeholder="Enter password"
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
            />
          </div>

          <button type="submit" style={primaryBtn}>
            Log In
          </button>
        </form>

        <div style={dividerStyle}>
          <div style={lineStyle} />
          <span>OR</span>
          <div style={lineStyle} />
        </div>

        <button type="button" style={secondaryBtn} onClick={goToRegister}>
          Create an Account
        </button>

        <button type="button" style={secondaryBtn} onClick={goToHome}>
          Return to Home Page
        </button>
      </div>
    </div>
  );
}

export default LoginPage;