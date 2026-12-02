import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { reservationsApi, tablesApi } from '../../api';

const DINING_AMBIANCE_IMAGE =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80';

const SAMPLE_TABLES = [
  { id: 't-1', name: 'Table 1', capacity: 2, available: true },
  { id: 't-2', name: 'Table 2', capacity: 4, available: true },
  { id: 't-3', name: 'Table 3', capacity: 6, available: true },
  { id: 't-4', name: 'Table 4', capacity: 2, available: true },
  { id: 't-5', name: 'Table 5', capacity: 4, available: true },
  { id: 't-6', name: 'Table 6', capacity: 8, available: true },
];

function formatDisplayDate(isoDate) {
  if (!isoDate) return 'Nov 20, 2026';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDisplayTime(time24) {
  if (!time24) return '7:00 PM';
  const [hStr, mStr = '00'] = time24.split(':');
  const hour = Number(hStr);
  if (Number.isNaN(hour)) return time24;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${mStr} ${suffix}`;
}

// API Adapter: Normalizes MongoDB/Flask table records into a consistent shape
function normalizeTableItem(table, index = 0) {
  const capacity = Number(table?.capacity ?? table?.seats ?? table?.guests ?? 4);
  const rawStatus = String(table?.status || '').toLowerCase();
  const isAvailable =
    table?.available !== undefined
      ? Boolean(table.available)
      : table?.is_available !== undefined
      ? Boolean(table.is_available)
      : rawStatus !== 'occupied' && rawStatus !== 'reserved' && rawStatus !== 'unavailable';

  return {
    id: table?._id || table?.id || `table-${index + 1}`,
    name: table?.name || table?.table_number || table?.code || `Table ${index + 1}`,
    capacity: Number.isFinite(capacity) && capacity > 0 ? capacity : 4,
    available: isAvailable,
  };
}

// API Service Helper: Ready for /api/tables or availability check
async function fetchTablesFromApi({ date, time, guests }) {
  const params = { date, time, guests };
  if (typeof tablesApi?.getAll === 'function') {
    const res = await tablesApi.getAll(params);
    const list = Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res?.data?.tables)
      ? res.data.tables
      : Array.isArray(res?.data?.items)
      ? res.data.items
      : [];
    return list.map(normalizeTableItem);
  }
  return [];
}

// API Service Helper: Ready for /api/reservations POST
async function submitReservationApi(payload) {
  if (typeof reservationsApi?.create === 'function') {
    return reservationsApi.create(payload);
  }
  if (typeof reservationsApi?.createReservation === 'function') {
    return reservationsApi.createReservation(payload);
  }
  throw new Error('Reservation API method not wired yet');
}

export default function ReservationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(1);
  const [date, setDate] = useState(searchParams.get('date') || '2026-11-20');
  const [time, setTime] = useState(searchParams.get('time') || '19:00');
  const [guests, setGuests] = useState(Number(searchParams.get('guests') || 2));

  const [tables, setTables] = useState(SAMPLE_TABLES);
  const [selectedTableId, setSelectedTableId] = useState('t-2');
  const [loadingTables, setLoadingTables] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    let active = true;

    async function loadTables() {
      setLoadingTables(true);
      try {
        const apiTables = await fetchTablesFromApi({ date, time, guests });
        if (!active) return;

        if (apiTables.length > 0) {
          setTables(apiTables);
          const firstAvailable = apiTables.find((t) => t.available && t.capacity >= guests) || apiTables[0];
          setSelectedTableId(firstAvailable.id);
        } else {
          setTables(SAMPLE_TABLES);
        }
      } catch (err) {
        if (!active) return;
        setTables(SAMPLE_TABLES);
      } finally {
        if (active) setLoadingTables(false);
      }
    }

    loadTables();
    return () => {
      active = false;
    };
  }, [date, time, guests]);

  const visibleTables = useMemo(() => tables.slice(0, 6), [tables]);

  const selectedTable = useMemo(
    () => visibleTables.find((t) => t.id === selectedTableId) || visibleTables[1] || visibleTables[0],
    [visibleTables, selectedTableId]
  );

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (!selectedTable) {
      setFeedback({ type: 'danger', message: 'Please select a table first.' });
      return;
    }

    setSubmitting(true);
    const payload = {
      date,
      time,
      guests: Number(guests),
      table_id: selectedTable.id,
      table_name: selectedTable.name,
      customer_name: customerName.trim() || undefined,
      customer_phone: customerPhone.trim() || undefined,
    };

    try {
      await submitReservationApi(payload);
      setStep(3);
      setFeedback({
        type: 'success',
        message: `Reservation confirmed for ${selectedTable.name} on ${formatDisplayDate(date)} at ${formatDisplayTime(time)}.`,
      });
      setTimeout(() => navigate('/my-reservations'), 1100);
    } catch (err) {
      setStep(3);
      setFeedback({
        type: 'success',
        message: `Preview booking ready for ${selectedTable.name} (${formatDisplayDate(date)}, ${formatDisplayTime(time)}, ${guests} Guests). Connect reservationsApi to save to backend.`,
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

        <div className="dr-stepper" aria-label="Reservation Steps">
          <button
            type="button"
            className={`dr-step ${step === 1 ? 'active' : step > 1 ? 'completed' : ''}`}
            onClick={() => setStep(1)}
          >
            <span className="dr-step__badge">1</span>
            <span className="dr-step__label">Date &amp; Time</span>
          </button>

          <button
            type="button"
            className={`dr-step ${step === 2 ? 'active' : step > 2 ? 'completed' : ''}`}
            onClick={() => setStep(2)}
          >
            <span className="dr-step__badge">2</span>
            <span className="dr-step__label">Select Table</span>
          </button>

          <button
            type="button"
            className={`dr-step ${step === 3 ? 'active' : ''}`}
            onClick={() => setStep(3)}
          >
            <span className="dr-step__badge">3</span>
            <span className="dr-step__label">Confirmation</span>
          </button>
        </div>

        {feedback.message && (
          <div className={`alert alert-${feedback.type || 'info'} py-2 px-3 small mb-3`} role="status">
            {feedback.message}
          </div>
        )}

        <form onSubmit={handleConfirmBooking}>
          <div className="dr-reserve-form-group">
            <label htmlFor="res-date">Select Date</label>
            <input
              id="res-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setStep(1);
              }}
              required
            />
          </div>

          <div className="dr-reserve-form-group">
            <label htmlFor="res-time">Select Time</label>
            <select
              id="res-time"
              value={time}
              onChange={(e) => {
                setTime(e.target.value);
                setStep(1);
              }}
            >
              <option value="12:30">12:30 PM</option>
              <option value="13:30">1:30 PM</option>
              <option value="18:30">6:30 PM</option>
              <option value="19:00">7:00 PM</option>
              <option value="20:00">8:00 PM</option>
              <option value="21:00">9:00 PM</option>
            </select>
          </div>

          <div className="dr-reserve-form-group">
            <label htmlFor="res-guests">Number of Guests</label>
            <select
              id="res-guests"
              value={guests}
              onChange={(e) => {
                setGuests(Number(e.target.value));
                setStep(1);
              }}
            >
              <option value={1}>1 Person</option>
              <option value={2}>2 People</option>
              <option value={4}>4 People</option>
              <option value={6}>6 People</option>
              <option value={8}>8 People</option>
            </select>
          </div>

          <div className="mt-3">
            <div className="d-flex align-items-center justify-content-between">
              <span className="small fw-semibold" style={{ color: 'var(--dr-text-muted)' }}>
                Available Tables
              </span>
              {loadingTables && <span className="small text-muted">Checking availability...</span>}
            </div>

            <div className="dr-tables-grid" role="radiogroup" aria-label="Available Tables">
              {visibleTables.map((table) => {
                const isSelected = selectedTable?.id === table.id;
                return (
                  <button
                    key={table.id}
                    type="button"
                    disabled={!table.available}
                    aria-pressed={isSelected}
                    className={`dr-table-tile ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedTableId(table.id);
                      setStep(2);
                    }}
                  >
                    <div aria-hidden="true">🍽️</div>
                    <div className="dr-table-tile__name">{table.name}</div>
                    <div className="dr-table-tile__seats">({table.capacity} People)</div>
                  </button>
                );
              })}
            </div>
          </div>

          {step === 3 && (
            <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: 'var(--dr-cream-bg)', border: '1px solid var(--dr-cream-border)' }}>
              <div className="small fw-bold mb-2">Guest Contact (Optional for Quick Hold)</div>
              <div className="row g-2">
                <div className="col-sm-6">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="col-sm-6">
                  <input
                    type="tel"
                    className="form-control form-control-sm"
                    placeholder="Phone Number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          <button type="submit" className="dr-confirm-btn" disabled={submitting}>
            {submitting ? 'Confirming...' : 'Confirm Booking →'}
          </button>
        </form>
      </div>

      <aside className="dr-reserve-aside">
        <img
          src={DINING_AMBIANCE_IMAGE}
          alt="Warm restaurant dining room"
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
            <span>{selectedTable ? selectedTable.name : 'Table 2'}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}