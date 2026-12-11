import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../api";

const AUTH_TABLE_IMAGE =
  "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1000&q=80";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const showError = (error, fallback) => setFeedback({
    type: "danger",
    message: error?.response?.data?.message ||
      Object.values(error?.response?.data?.errors || {})[0] ||
      error.message || fallback,
  });

  const sendCode = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", message: "" });
    try {
      await authApi.sendRegistrationCode({ email: email.trim(), name: name.trim() });
      setStep("verify");
      setFeedback({ type: "success", message: "Verification code sent. Check your inbox and spam folder." });
    } catch (error) {
      showError(error, "Unable to send verification code.");
    } finally {
      setSubmitting(false);
    }
  };

  const verifyCode = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", message: "" });
    try {
      await authApi.verifyRegistrationCode({ email: email.trim(), code: code.trim() });
      setStep("details");
      setFeedback({ type: "success", message: "Email verified. Complete your account details below." });
    } catch (error) {
      showError(error, "Unable to verify email address.");
    } finally {
      setSubmitting(false);
    }
  };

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
      navigate("/login", {
        replace: true,
        state: { registered: true, message: "Your email is verified and your account is ready. Please sign in." },
      });
    } catch (error) {
      showError(error, "Registration failed.");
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
            <div className="emblem" aria-hidden="true">🍽️</div>
            <div className="title">DineReserve</div>
            <div className="tag">Reserve • Dine • Enjoy</div>
          </div>
          <div className="dr-auth-visual__quote"><p>“Good Food, Good Mood”</p></div>
          <img src={AUTH_TABLE_IMAGE} alt="Candlelit dining table" className="dr-auth-visual__photo" />
        </div>
      </section>
      <section className="dr-auth-form-pane">
        <div className="dr-auth-box">
          <div className="dr-auth-tabs">
            <button type="button" className="dr-auth-tab" onClick={() => navigate("/login")}>Sign In</button>
            <button type="button" className="dr-auth-tab active">Register</button>
          </div>
          <h1 className="dr-auth-heading">Create Account</h1>
          <p className="dr-auth-sub">Verify your email first, then complete your DineReserve profile.</p>
          <div className="d-flex gap-2 mb-3 small">
            <span className={step === "email" ? "fw-bold text-success" : "text-muted"}>1. Email</span>
            <span className="text-muted">—</span>
            <span className={step === "verify" ? "fw-bold text-success" : "text-muted"}>2. Verify</span>
            <span className="text-muted">—</span>
            <span className={step === "details" ? "fw-bold text-success" : "text-muted"}>3. Details</span>
          </div>
          {feedback.message && (
            <div className={`alert alert-${feedback.type} py-2 px-3 small`} role="alert">{feedback.message}</div>
          )}

          {step === "email" && (
            <form onSubmit={sendCode}>
              <div className="dr-input-wrap">
                <input type="email" placeholder="Email Address" aria-label="Email Address" autoComplete="email"
                  value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <button type="submit" className="dr-auth-submit" disabled={submitting}>
                {submitting ? "Sending code..." : "Send verification code →"}
              </button>
            </form>
          )}

          {step === "verify" && (
            <form onSubmit={verifyCode}>
              <div className="small text-muted mb-2">Code sent to <strong>{email}</strong></div>
              <div className="dr-input-wrap">
                <input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
                  placeholder="6-digit verification code" aria-label="Verification code"
                  value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} required />
              </div>
              <button type="submit" className="dr-auth-submit" disabled={submitting || code.length !== 6}>
                {submitting ? "Verifying..." : "Verify email →"}
              </button>
              <button type="button" className="btn btn-link w-100 mt-2" disabled={submitting}
                onClick={sendCode}>Resend code</button>
              <button type="button" className="btn btn-link w-100" disabled={submitting}
                onClick={() => { setStep("email"); setCode(""); setFeedback({ type: "", message: "" }); }}>Change email</button>
            </form>
          )}

          {step === "details" && (
            <form onSubmit={handleRegister}>
              <div className="small text-success mb-2">Verified email: <strong>{email}</strong></div>
              <div className="dr-input-wrap">
                <input type="text" placeholder="Full Name" aria-label="Full Name" autoComplete="name"
                  value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="dr-input-wrap">
                <input type="tel" placeholder="Phone Number" aria-label="Phone Number" autoComplete="tel"
                  value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <div className="dr-input-wrap">
                <input type={showPassword ? "text" : "password"} placeholder="Password (at least 8 characters)"
                  aria-label="Password" autoComplete="new-password" minLength={8}
                  value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" className="dr-input-wrap__toggle" onClick={() => setShowPassword((v) => !v)}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <button type="submit" className="dr-auth-submit" disabled={submitting}>
                {submitting ? "Creating account..." : "Create Account →"}
              </button>
            </form>
          )}
          <p className="dr-auth-footer-note">Already have an account? <Link to="/login">Sign In</Link></p>
        </div>
      </section>
    </div>
  );
}
