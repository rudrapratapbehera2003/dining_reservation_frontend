import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as apiModule from '../../api';
import * as storeModule from '../../store/authStore';

const AUTH_TABLE_IMAGE =
  'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1000&q=80';

function unwrapResponse(res) {
  let current = res?.data !== undefined ? res.data : res;
  // Unwrap one level of { data: ... } if present
  if (
    current &&
    typeof current === 'object' &&
    current.data &&
    typeof current.data === 'object' &&
    !Array.isArray(current.data) &&
    (current.data.token ||
      current.data.access_token ||
      current.data.user ||
      current.data.email ||
      current.data.id ||
      current.data._id)
  ) {
    current = { ...current, ...current.data };
  }
  return current && typeof current === 'object' ? current : {};
}

function extractAuthPayload(rawRes, fallbackEmail) {
  const obj = unwrapResponse(rawRes);
  const nestedUser =
    obj.user || obj.data?.user || obj.profile || obj.account || obj.member || null;

  const token =
    obj.token ||
    obj.access_token ||
    obj.jwt ||
    obj.auth_token ||
    obj.data?.token ||
    obj.data?.access_token ||
    '';

  const derivedEmail =
    nestedUser?.email || obj.email || obj.user_email || fallbackEmail;

  const derivedName =
    nestedUser?.name ||
    nestedUser?.full_name ||
    nestedUser?.username ||
    obj.name ||
    obj.full_name ||
    obj.username ||
    (derivedEmail ? derivedEmail.split('@')[0] : 'Guest');

  const user = {
    ...(nestedUser && typeof nestedUser === 'object' ? nestedUser : {}),
    id: nestedUser?.id || nestedUser?._id || obj.id || obj._id || obj.user_id,
    name: derivedName,
    email: derivedEmail,
    role: nestedUser?.role || nestedUser?.user_role || obj.role || 'customer',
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
      if (user.name) localStorage.setItem('user_name', user.name);
      if (user.email) localStorage.setItem('user_email', user.email);
      if (user.role) localStorage.setItem('role', user.role);
    }
    localStorage.setItem('isAuthenticated', 'true');
  } catch (_) {
    // Ignore storage restrictions
  }

  try {
    const store = storeModule?.default || storeModule?.useAuthStore;
    if (store && typeof store.getState === 'function') {
      const state = store.getState();
      if (typeof state?.setAuth === 'function') {
        state.setAuth({ user, token, isAuthenticated: true });
      } else if (typeof state?.login === 'function') {
        state.login({ user, token });
      } else if (typeof state?.setUser === 'function') {
        state.setUser(user);
      }

      if (typeof store.setState === 'function') {
        store.setState((prev) => ({
          ...prev,
          user: user || prev?.user,
          token: token || prev?.token,
          isAuthenticated: true,
        }));
      }
    }
  } catch (_) {
    // Keep UI resilient if store API differs
  }
}

async function loginUserApi(credentials) {
  const authApi = apiModule?.authApi || apiModule?.default?.authApi || {};
  if (typeof authApi.login === 'function') {
    return authApi.login(credentials);
  }
  if (typeof authApi.signIn === 'function') {
    return authApi.signIn(credentials);
  }
  throw new Error('authApi.login is not exported from src/api');
}

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setFeedback({ type: '', message: '' });
    setSubmitting(true);

    const trimmedEmail = email.trim();
    const payload = {
      email: trimmedEmail,
      password,
      remember_me: rememberMe,
    };

    try {
      const res = await loginUserApi(payload);
      const { token, user } = extractAuthPayload(res, trimmedEmail);

      saveSessionSafely({ user, token });
      setFeedback({
        type: 'success',
        message: `Signed in as ${user.name || user.email}. Redirecting to My Reservations...`,
      });
      setTimeout(() => navigate('/my-reservations', { replace: true }), 500);
    } catch (err) {
      const serverMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Unable to sign in. Please check your credentials.';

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
              aria-selected="true"
              className="dr-auth-tab active"
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected="false"
              className="dr-auth-tab"
              onClick={() => navigate('/register')}
            >
              Register
            </button>
          </div>

          <h1 className="dr-auth-heading">Welcome Back!</h1>
          <p className="dr-auth-sub">Sign in to your account with your email and password</p>

          {feedback.message && (
            <div className={`alert alert-${feedback.type || 'info'} py-2 px-3 small mb-3`} role="status">
              {feedback.message}
            </div>
          )}

          <form onSubmit={handleLogin}>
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

            <div className="dr-auth-meta-row">
              <label className="dr-remember-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember Me</span>
              </label>

              <Link
                to="/login"
                onClick={(e) => {
                  e.preventDefault();
                  setFeedback({
                    type: 'info',
                    message: 'Password reset can be wired to your backend reset endpoint.',
                  });
                }}
                className="dr-forgot-link"
              >
                Forgot Password?
              </Link>
            </div>

            <button type="submit" className="dr-auth-submit" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in →'}
            </button>
          </form>

          <p className="dr-auth-footer-note">
            Don&apos;t have an account? <Link to="/register">Register Now</Link>
          </p>
        </div>
      </section>
    </div>
  );
}