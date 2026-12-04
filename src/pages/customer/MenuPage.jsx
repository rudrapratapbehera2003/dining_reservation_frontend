import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { menuApi, reservationsApi, ordersApi } from "../../api";
import { useAuthStore } from "../../store/authStore";
import SmartImage from "../../components/SmartImage";

const MENU_BANNER_IMAGE =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80";
const CATEGORIES = [
  "All",
  "Starters",
  "Main Course",
  "Pizzas",
  "Desserts",
  "Beverages",
];
const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);

export default function MenuPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState("default");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cart, setCart] = useState({});
  const [reservations, setReservations] = useState([]);
  const [reservationId, setReservationId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    menuApi
      .getAll(category === "All" ? {} : { category })
      .then((r) => {
        if (active)
          setItems(
            (r?.data?.menu_items || []).map((i) => ({
              ...i,
              id: i._id,
              name: i.item_name,
              available: i.is_available !== false,
            })),
          );
      })
      .catch((e) => {
        if (active) {
          setItems([]);
          setError(e?.response?.data?.message || "Unable to load menu.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category]);
  useEffect(() => {
    let active = true;
    if (user?.id) {
      reservationsApi
        .getByUser(user.id)
        .then((r) => {
          if (active) {
            const eligible = (r?.data?.reservations || []).filter(
              (x) =>
                new Date(x.reservation_time) >= new Date(new Date().setHours(0, 0, 0, 0)) &&
                !["COMPLETED", "CANCELLED"].includes(x.status),
            );
            setReservations(eligible);
            setReservationId(eligible[0]?._id || "");
          }
        })
        .catch(() => {
          if (active) setReservations([]);
        });
    }
    return () => {
      active = false;
    };
  }, [user?.id]);
  const visible = useMemo(() => {
    let rows = items.filter(
      (i) =>
        (!search ||
          i.name?.toLowerCase().includes(search.toLowerCase()) ||
          i.category?.toLowerCase().includes(search.toLowerCase())) &&
        (!availableOnly || i.available),
    );
    if (sort === "price-asc")
      rows = [...rows].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price-desc")
      rows = [...rows].sort((a, b) => Number(b.price) - Number(a.price));
    return rows;
  }, [items, search, availableOnly, sort]);
  const add = (item) =>
    setCart((old) => ({
      ...old,
      [item.id]: { item, quantity: (old[item.id]?.quantity || 0) + 1 },
    }));

  const cartRows = Object.values(cart);
  const count = cartRows.reduce((sum, x) => sum + x.quantity, 0);
  const total = cartRows.reduce(
    (sum, x) => sum + Number(x.item.price) * x.quantity,
    0,
  );
  const placeOrder = async () => {
    if (!user?.id) {
      navigate("/login", { state: { from: { pathname: "/menu" } } });
      return;
    }
    if (!reservationId) {
      setFeedback({
        type: "danger",
        message:
          "You need an upcoming active reservation before placing an order.",
      });
      return;
    }
    setSubmitting(true);
    setFeedback({ type: "", message: "" });
    try {
      await ordersApi.create({
        reservation_id: reservationId,
        user_id: user.id,
        items: cartRows.map((x) => ({
          item_id: x.item._id,
          quantity: x.quantity,
        })),
      });
      setCart({});
      setFeedback({ type: "success", message: "Order placed successfully." });
      navigate("/orders");
    } catch (e) {
      setFeedback({
        type: "danger",
        message:
          e?.response?.data?.message ||
          Object.values(e?.response?.data?.errors || {})[0] ||
          "Order could not be placed. Please verify your reservation date and status.",
      });
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <>
      <section
        className="dr-menu-banner"
        style={{ backgroundImage: "url(" + MENU_BANNER_IMAGE + ")" }}
      >
        <div className="dr-menu-banner__overlay" />
        <div className="dr-menu-banner__content">
          <h1>Our Menu</h1>
          <p>A culinary journey of delightful flavors</p>
        </div>
      </section>
      <div className="dr-menu-container">
        <div
          className="dr-category-pills"
          role="tablist"
          aria-label="Menu Categories"
        >
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              className={"dr-pill-btn " + (category === c ? "active" : "")}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="dr-menu-toolbar">
          <div className="dr-search-box">
            <input
              type="search"
              placeholder="Search menu items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search menu items"
            />
          </div>
          <div className="d-flex flex-wrap align-items-center gap-3">
            <label className="small d-flex gap-2 align-items-center">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
              />{" "}
              Available only
            </label>
            <select
              className="form-select form-select-sm"
              style={{ width: "auto" }}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="default">Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
        {error && <div className="alert alert-danger">{error}</div>}
        {feedback.message && (
          <div className={"alert alert-" + feedback.type}>
            {feedback.message}
          </div>
        )}
        {loading ? (
          <p className="py-4 text-muted">Loading menu...</p>
        ) : visible.length === 0 ? (
          <div className="p-4 text-center text-muted">
            {error
              ? "Menu is unavailable until the server responds."
              : "No dishes match your current filters."}
          </div>
        ) : (
          <div className="dr-menu-page-grid">
            {visible.map((d) => (
              <article key={d._id} className="dr-dish-card">
                <SmartImage
                  src={d.image_url}
                  fallback={MENU_BANNER_IMAGE}
                  alt={d.name}
                  className="dr-dish-card__img"
                />
                <div className="dr-dish-card__body">
                  <div>
                    <div className="dr-dish-card__meta">{d.category}</div>
                    <h2 className="dr-dish-card__title">{d.name}</h2>
                    {d.description && (
                      <p className="small text-muted">{d.description}</p>
                    )}
                  </div>
                  <div className="dr-dish-card__footer">
                    <span className="dr-dish-card__price">
                      {Number(d.price).toFixed(2)}
                    </span>
                    {d.available ? (
                      <button
                        type="button"
                        className="dr-dish-card__add-btn"
                        onClick={() => add(d)}
                        aria-label={"Add " + d.name + " to order"}
                      >
                        +
                      </button>
                    ) : (
                      <span className="small text-danger">Unavailable</span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        <div className="text-center mt-4">
          <Link className="btn btn-outline-primary" to="/reservations">
            Reserve a table
          </Link>
        </div>
      </div>
      {count > 0 && (
        <div
          className="dr-cart-bar"
          role="region"
          aria-label="Selected Order Summary"
        >
          <div>
            <strong>{count}</strong> item(s) ·{" "}
            <strong>{total.toFixed(2)}</strong>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            {user && (
              <select
                className="form-select form-select-sm"
                style={{ maxWidth: 240 }}
                value={reservationId}
                onChange={(e) => setReservationId(e.target.value)}
                aria-label="Select a reservation"
              >
                <option value="">Select today's reservation</option>
                {reservations.map((r) => (
                  <option key={r._id} value={r._id}>
                    {new Date(r.reservation_time).toLocaleString([], {
                      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
                    })} · Table {r.table_number || "—"}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              className="btn btn-sm btn-outline-light"
              onClick={() => setCart({})}
            >
              Clear
            </button>
            <button
              type="button"
              className="dr-find-btn py-2 px-3"
              style={{
                backgroundColor: "var(--dr-gold)",
                color: "var(--dr-forest-dark)",
              }}
              disabled={submitting}
              onClick={placeOrder}
            >
              {submitting ? "Submitting..." : "Place Order →"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
