import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as apiModule from '../../api';
import * as storeModule from '../../store/authStore';

const AUTH_TABLE_IMAGE =
  'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1000&q=80';

function extractAuthPayload(resData, fallbackName, fallbackEmail, fallbackPhone) {
  const root = resData && typeof resData === 'object' ? resData : {};
  const nested = root.data && typeof root.data === 'object' ? root.data : {};

  const token =
    root.token ||
    root.access_token ||
    root.jwt ||
    nested.token ||
    nested.access_token ||
    nested.jwt ||
    '';

  const rawUser =
    root.user ||
    nested.user ||
    (root.email || nested.email ? { ...nested, ...root } : null);

  const user = rawUser
    ? {
        ...rawUser,
        name: rawUser.name || rawUser.full_name || fallbackName,
        email: rawUser.email || fallbackEmail,
        phone: rawUser.phone || fallbackPhone,
        role: rawUser.role || rawUser.user_role || 'customer',
      }
    : {
        name: fallbackName,
        email: fallbackEmail,
        phone: fallbackPhone,
        role: 'customer',
      };

  return { token, user };
}

function saveSessionSafely({ user, token }) {
  try {
    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem('access_token', token);
    }
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
      if (user.role) {
        localStorage.setItem('role', user.role);
      }
    }
  } catch (_) {
    // Ignore storage errors
  }

  try {
    const hook = storeModule?.default || storeModule?.useAuthStore;
    if (typeof hook === 'function' && typeof hook.getState === 'function') {
      const state = hook.getState();
      if (typeof state?.setAuth === 'function') {
        state.setAuth({ user, token });
      } else if (typeof state?.login === 'function') {
        state.login(user, token);
      } else if (typeof state?.setUser === 'function') {
        state.setUser(user);
        if (typeof state?.setToken === 'function' && token) {
          state.setToken(token);
        }
      }
    }
  } catch (_) {
    // Ignore store mismatch
  }
}

async function registerUserApi(payload) {
  const authApi = apiModule?.authApi || apiModule?.default?.authApi || {};
  const axiosInstance =
    apiModule?.axiosInstance ||
    apiModule?.default?.axiosInstance ||
    apiModule?.api ||
    null;

  if (typeof authApi.register === 'function') {
    return authApi.register(payload);
  }
  if (typeof authApi.signUp === 'function') {
    return authApi.signUp(payload);
  }
  if (axiosInstance && typeof axiosInstance.post === 'function') {
    return axiosInstance.post('/api/auth/register', payload);
  }
  throw new Error('No register API client method found');
}

export default function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleRegister = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    setSubmitting(true);

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();

    const payload = {
      name: cleanName,
      full_name: cleanName,
      email: cleanEmail,
      phone: cleanPhone || undefined,
      password,
    };

    try {
      const res = await registerUserApi(payload);
      const { token, user } = extractAuthPayload(
        res?.data ?? res,
        cleanName,
        cleanEmail,
        cleanPhone
      );

      if (token) {
        saveSessionSafely({ user, token });
        setFeedback({
          type: 'success',
          message: 'Registration successful! Redirecting to My Reservations...',
        });
        setTimeout(() => navigate('/my-reservations'), 700);
      } else {
        setFeedback({
          type: 'success',
          message: 'Account created successfully! Redirecting to Sign In...',
        });
        setTimeout(() => navigate('/login'), 800);
      }
    } catch (err) {
      const serverMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Registration failed. Please check your details or backend connection.';

      setFeedback({
        type: 'danger',
        message: serverMsg,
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
        aria-label="DineReserve Brand Showcase"
      >
        <div className="dr-auth-visual__overlay" />
        <div className="dr-auth-visual__inner">
          <div className="dr-auth-visual__brand">
            <div className="emblem" aria-hidden="true">🍽️</div>
            <div className="title">DineReserve</div>
            <div className="tag">Reserve • Dine • Enjoy</div>
          </div>

          <div className="dr-auth-visual__quote">
            <p>&ldquo;Good Food, Good Mood&rdquo;</p>
          </div>

          <img
            src={AUTH_TABLE_IMAGE}
            alt="Candlelit dining table at DineReserve"
            className="dr-auth-visual__photo"
          />
        </div>
      </section>

      <section className="dr-auth-form-pane">
        <div className="dr-auth-box">
          <div className="dr-auth-tabs" role="tablist" aria-label="Authentication Mode">
            <button
              type="button"
              role="tab"
              aria-selected="false"
              className="dr-auth-tab"
              onClick={() => navigate('/login')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected="true"
              className="dr-auth-tab active"
            >
              Register
            </button>
          </div>

          <h1 className="dr-auth-heading">Create Account</h1>
          <p className="dr-auth-sub">Join DineReserve to book tables and track orders</p>

          {feedback.message && (
            <div className={`alert alert-${feedback.type || 'info'} py-2 px-3 small mb-3`} role="status">
              {feedback.message}
            </div>
          )}

          <form onSubmit={handleRegister}>
            <div className="dr-input-wrap">
              <input
                type="text"
                placeholder="Full Name"
                aria-label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="dr-input-wrap">
              <input
                type="email"
                placeholder="Email Address"
                aria-label="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="dr-input-wrap">
              <input
                type="tel"
                placeholder="Phone Number (Optional)"
                aria-label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="dr-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                aria-label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="dr-input-wrap__toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <button type="submit" className="dr-auth-submit" disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Create Account →'}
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