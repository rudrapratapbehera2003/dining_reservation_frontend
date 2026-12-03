import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../api";

const AUTH_TABLE_IMAGE =
  "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1000&q=80";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const handleRegister = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", message: "" });
    try {
      await authApi.register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      setFeedback({
        type: "success",
        message: "Account created. Please sign in.",
      });
      navigate("/login", { replace: true, state: { registered: true } });
    } catch (error) {
      setFeedback({
        type: "danger",
        message:
          error?.response?.data?.message ||
          Object.values(error?.response?.data?.errors || {})[0] ||
          error.message ||
          "Registration failed.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dr-auth-shell">
      <section
        className="dr-auth-visual"
        style={{ backgroundImage: `url(${AUTH_TABLE_IMAGE})` }}
        aria-label="DineReserve"
      >
        <div className="dr-auth-visual__overlay" />
        <div className="dr-auth-visual__inner">
          <div className="dr-auth-visual__brand">
            <div className="emblem" aria-hidden="true">
              🍽️
            </div>
            <div className="title">DineReserve</div>
            <div className="tag">Reserve • Dine • Enjoy</div>
          </div>
          <div className="dr-auth-visual__quote">
            <p>“Good Food, Good Mood”</p>
          </div>
          <img
            src={AUTH_TABLE_IMAGE}
            alt="Candlelit dining table"
            className="dr-auth-visual__photo"
          />
        </div>
      </section>
      <section className="dr-auth-form-pane">
        <div className="dr-auth-box">
          <div className="dr-auth-tabs">
            <button
              type="button"
              className="dr-auth-tab"
              onClick={() => navigate("/login")}
            >
              Sign In
            </button>
            <button type="button" className="dr-auth-tab active">
              Register
            </button>
          </div>
          <h1 className="dr-auth-heading">Create Account</h1>
          <p className="dr-auth-sub">
            Join DineReserve to book tables and track orders
          </p>
          {feedback.message && (
            <div
              className={`alert alert-${feedback.type} py-2 px-3 small`}
              role="alert"
            >
              {feedback.message}
            </div>
          )}
          <form onSubmit={handleRegister}>
            <div className="dr-input-wrap">
              <input
                type="text"
                placeholder="Full Name"
                aria-label="Full Name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="dr-input-wrap">
              <input
                type="email"
                placeholder="Email Address"
                aria-label="Email Address"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="dr-input-wrap">
              <input
                type="tel"
                placeholder="Phone Number"
                aria-label="Phone Number"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
            <div className="dr-input-wrap">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password (at least 6 characters)"
                aria-label="Password"
                autoComplete="new-password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="dr-input-wrap__toggle"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <button
              type="submit"
              className="dr-auth-submit"
              disabled={submitting}
            >
              {submitting ? "Creating Account..." : "Create Account →"}
            </button>
          </form>
          <p className="dr-auth-footer-note">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
