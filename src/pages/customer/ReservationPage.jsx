import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { reservationsApi, tablesApi } from "../../api";
import { useAuthStore } from "../../store/authStore";
import SmartImage from "../../components/SmartImage";
import { Link } from "react-router-dom";

const DINING_AMBIANCE_IMAGE =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80";
const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);

function formatDisplayDate(value) {
  if (!value) return "Select a date";
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
function formatDisplayTime(value) {
  if (!value) return "Select a time";
  const [h, m] = value.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function ReservationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const [date, setDate] = useState(searchParams.get("date") || today);
  const [time, setTime] = useState(searchParams.get("time") || "19:00");
  const [guests, setGuests] = useState(Number(searchParams.get("guests") || 2));
  const [tables, setTables] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState("");
  const [loadingTables, setLoadingTables] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [specialRequest, setSpecialRequest] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingTables(true);
    tablesApi
      .getAll()
      .then((response) => {
        if (!active) return;
        const rows = response?.data?.tables || [];
        setTables(rows);
        setSelectedTableId((current) =>
          rows.some((t) => t._id === current) ? current : "",
        );
      })
      .catch((error) => {
        if (active)
          setFeedback({
            type: "danger",
            message:
              error?.response?.data?.message ||
              "Unable to load tables. Please try again.",
          });
      })
      .finally(() => {
        if (active) setLoadingTables(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const availableTables = useMemo(
    () =>
      tables.filter(
        (table) =>
          table.is_active !== false &&
          String(table.status || "").toUpperCase() === "AVAILABLE",
      ),
    [tables],
  );
  const selectedTable = availableTables.find(
    (table) => table._id === selectedTableId,
  );

  const handleConfirmBooking = async (event) => {
    event.preventDefault();
    setFeedback({ type: "", message: "" });
    if (!user?.id) {
      navigate("/login", { state: { from: { pathname: "/reservations" } } });
      return;
    }
    if (!selectedTable) {
      setFeedback({
        type: "danger",
        message: "Please select a suitable available table.",
      });
      return;
    }
    if (date < today) {
      setFeedback({ type: "danger", message: "Please select a future date." });
      return;
    }
    setSubmitting(true);
    try {
      await reservationsApi.create({
        user_id: user.id,
        user_name: user.name,
        table_id: selectedTable._id,
        guest_count: Number(guests),
        reservation_time: new Date(`${date}T${time}:00`).toISOString(),
        special_request: specialRequest.trim(),
      });
      setConfirmed(true);
      setFeedback({
        type: "success",
        message: "Your reservation request was submitted successfully.",
      });
    } catch (error) {
      setFeedback({
        type: "danger",
        message:
          error?.response?.data?.message ||
          Object.values(error?.response?.data?.errors || {})[0] ||
          "Reservation could not be created. Please check the details and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dr-reserve-page">
      <div className="dr-reserve-card">
        <h1>Book a Table</h1>
        <p className="dr-reserve-card__sub">
          Choose your preferred date, time and party size
        </p>
        {feedback.message && (
          <div
            className={`alert alert-${feedback.type} py-2 px-3 small`}
            role="alert"
          >
            {feedback.message}
          </div>
        )}
        {confirmed ? (
          <div className="text-center py-4">
            <h2>Reservation successfully added!</h2>
            <p>Your reservation has been added and is awaiting restaurant confirmation. Go to the Menu page to add dishes to this reservation.</p>
            <div className="d-grid gap-2">
              <Link className="dr-confirm-btn text-center text-decoration-none" to="/menu">Go to Menu and add food →</Link>
              <button className="btn btn-outline-secondary" onClick={() => navigate("/my-bookings")}>View My Bookings</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirmBooking}>
            <div className="dr-reserve-form-group">
              <label htmlFor="res-date">Select Date</label>
              <input
                id="res-date"
                type="date"
                min={today}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setFeedback({ type: "", message: "" });
                }}
                required
              />
            </div>
            <div className="dr-reserve-form-group">
              <label htmlFor="res-time">Select Time</label>
              <select
                id="res-time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              >
                {["12:30", "13:30", "18:30", "19:00", "20:00", "21:00"].map(
                  (v) => (
                    <option key={v} value={v}>
                      {formatDisplayTime(v)}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div className="dr-reserve-form-group">
              <label htmlFor="res-guests">Number of Guests</label>
              <select
                id="res-guests"
                value={guests}
                onChange={(e) => {
                  setGuests(Number(e.target.value));
                  setSelectedTableId("");
                }}
              >
                {Array.from({ length: 20 }, (_, index) => index + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "Person" : "People"}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small fw-semibold">
                  Available tables (availability and reservation conflicts)
                </span>
                {loadingTables && (
                  <span className="small text-muted">Loading...</span>
                )}
              </div>
              {loadingTables ? (
                <p className="text-muted small">Loading tables...</p>
              ) : availableTables.length === 0 ? (
                <p className="text-muted small">
                  No tables are currently marked available. Please choose another time or contact the restaurant.
                </p>
              ) : (
                <div
                  className="dr-tables-grid"
                  role="radiogroup"
                  aria-label="Available Tables"
                >
                  {availableTables.map((table) => (
                    <button
                      key={table._id}
                      type="button"
                      aria-pressed={selectedTableId === table._id}
                      className={`dr-table-tile ${selectedTableId === table._id ? "selected" : ""}`}
                      onClick={() => setSelectedTableId(table._id)}
                    >
                      <SmartImage src={table.image_url || table.design_id} alt={table.table_number} fallback="" style={{ width: "100%", height: 62, objectFit: "cover", borderRadius: 8, marginBottom: 6 }} />
                      <div className="dr-table-tile__name">
                        {table.table_number}
                      </div>
                      <div className="dr-table-tile__seats">
                        ({table.capacity} seats · {table.zone})
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="dr-reserve-form-group mt-3">
              <label htmlFor="special-request">
                Special request (optional)
              </label>
              <textarea
                id="special-request"
                className="form-control"
                rows="3"
                maxLength={500}
                value={specialRequest}
                onChange={(e) => setSpecialRequest(e.target.value)}
              />
            </div>
            {!user && (
              <p className="small text-muted">
                You'll be asked to sign in before submitting your reservation.
              </p>
            )}
            <button
              type="submit"
              className="dr-confirm-btn"
              disabled={submitting || loadingTables || !selectedTable}
            >
              {submitting ? "Submitting..." : "Confirm Booking →"}
            </button>
          </form>
        )}
      </div>
      <aside className="dr-reserve-aside">
        <SmartImage
          src={selectedTable?.image_url || selectedTable?.design_id}
          fallback={DINING_AMBIANCE_IMAGE}
          alt={selectedTable ? `Selected ${selectedTable.table_number} table design` : "Restaurant dining room"}
          className="dr-reserve-aside__photo"
        />
        <div className="dr-summary-card">
          <h2>Booking Summary</h2>
          <div className="dr-summary-card__row">
            <span>Date:</span>
            <span>{formatDisplayDate(date)}</span>
          </div>
          <div className="dr-summary-card__row">
            <span>Time:</span>
            <span>{formatDisplayTime(time)}</span>
          </div>
          <div className="dr-summary-card__row">
            <span>Guests:</span>
            <span>{guests}</span>
          </div>
          <div className="dr-summary-card__row">
            <span>Table:</span>
            <span>{selectedTable?.table_number || "Not selected"}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
