import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authApi } from "../../api";
import { useAuthStore } from "../../store/authStore";

const AUTH_TABLE_IMAGE =
  "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1000&q=80";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setUser = useAuthStore((state) => state.setUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const handleLogin = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", message: "" });
    try {
      const response = await authApi.login({ email: email.trim(), password });
      const user = response?.data?.user;
      if (!user?.id)
        throw new Error("The server did not return a valid user profile.");
      setUser(user);
      const destination =
        location.state?.from?.pathname ||
        (String(user.role).toLowerCase() === "admin"
          ? "/admin"
          : "/my-bookings");
      navigate(destination, { replace: true });
    } catch (error) {
      setFeedback({
        type: "danger",
        message:
          error?.response?.data?.message ||
          Object.values(error?.response?.data?.errors || {})[0] ||
          error.message ||
          "Unable to sign in.",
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
            <button type="button" className="dr-auth-tab active">
              Sign In
            </button>
            <button
              type="button"
              className="dr-auth-tab"
              onClick={() => navigate("/register")}
            >
              Register
            </button>
          </div>
          <h1 className="dr-auth-heading">Welcome Back!</h1>
          <p className="dr-auth-sub">
            Sign in to your account with your email and password
          </p>
          {feedback.message && (
            <div
              className={`alert alert-${feedback.type} py-2 px-3 small`}
              role="alert"
            >
              {feedback.message}
            </div>
          )}
          <form onSubmit={handleLogin}>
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
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                aria-label="Password"
                autoComplete="current-password"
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
              {submitting ? "Signing in..." : "Sign in →"}
            </button>
          </form>
          <p className="dr-auth-footer-note">
            Don't have an account? <Link to="/register">Register Now</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
