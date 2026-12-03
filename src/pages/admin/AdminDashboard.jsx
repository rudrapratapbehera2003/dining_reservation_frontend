import { useEffect, useMemo, useState } from "react";
import { Row, Col, Card, Badge, Button } from "react-bootstrap";
import {
  FiCalendar,
  FiShoppingBag,
  FiClock,
  FiCheckCircle,
  FiUsers,
  FiPhone,
} from "react-icons/fi";
import { reservationsApi } from "../../api";

const RESERVATION_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SEATED",
  "COMPLETED",
  "CANCELLED",
];
const ORDER_STATUSES = [
  "PENDING",
  "PREPARING",
  "SERVED",
  "COMPLETED",
  "CANCELLED",
];
const StatCard = ({ icon, label, value, hint }) => (
  <Card className="dr-card border-0 h-100">
    <Card.Body className="d-flex align-items-center gap-3">
      <div
        className="rounded-3 d-flex align-items-center justify-content-center"
        style={{
          width: 48,
          height: 48,
          backgroundColor: "rgba(13,59,46,0.1)",
          color: "var(--dr-primary)",
        }}
      >
        {icon}
      </div>
      <div>
        <small className="text-muted d-block">{label}</small>
        <h4 className="mb-0 fw-bold">{value}</h4>
        {hint && <small className="text-muted">{hint}</small>}
      </div>
    </Card.Body>
  </Card>
);
const BarList = ({ title, rows, total }) => (
  <Card className="dr-card border-0 h-100">
    <Card.Body>
      <h5 className="mb-3">{title}</h5>
      {rows.map(([label, count]) => (
        <div key={label} className="mb-3">
          <div className="d-flex justify-content-between small mb-1">
            <span>{label}</span>
            <strong>{count}</strong>
          </div>
          <div
            className="progress"
            style={{ height: 9, background: "#edf0ed" }}
          >
            <div
              className="progress-bar"
              role="progressbar"
              aria-valuenow={count}
              aria-valuemin="0"
              aria-valuemax={total || 1}
              style={{
                width: (count / Math.max(total, 1)) * 100 + "%",
                backgroundColor:
                  label === "CANCELLED" ? "#b94a48" : "var(--dr-primary)",
              }}
            />
          </div>
        </div>
      ))}
    </Card.Body>
  </Card>
);

export default function AdminDashboard() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await reservationsApi.getAllAdmin();
      setReservations(response?.data?.reservations || []);
    } catch (err) {
      setError(
        err?.response?.data?.message || "Unable to load dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const orders = useMemo(
    () =>
      reservations.flatMap((reservation) =>
        (reservation.orders || []).map((order) => ({
          ...order,
          customer: reservation.customer,
          table_number: reservation.table_number,
        })),
      ),
    [reservations],
  );
  const pending = reservations.filter((r) => r.status === "PENDING").length;
  const confirmed = reservations.filter((r) => r.status === "CONFIRMED").length;
  const guests = reservations.reduce(
    (sum, r) => sum + Number(r.guest_count || 0),
    0,
  );
  const reservationCounts = RESERVATION_STATUSES.map((s) => [
    s,
    reservations.filter((r) => r.status === s).length,
  ]);
  const orderCounts = ORDER_STATUSES.map((s) => [
    s,
    orders.filter((o) => o.status === s).length,
  ]);
  const recent = [...reservations]
    .sort(
      (a, b) =>
        new Date(b.reservation_time || 0) - new Date(a.reservation_time || 0),
    )
    .slice(0, 7);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="section-title mb-1">Admin Dashboard</h2>
          <small className="text-muted">
            Live restaurant operations overview
          </small>
        </div>
        <Button size="sm" variant="outline-primary" onClick={load}>
          Refresh data
        </Button>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      <Row className="g-3 mb-4">
        <Col sm={6} xl={3}>
          <StatCard
            icon={<FiCalendar size={22} />}
            label="Reservations"
            value={loading ? "—" : reservations.length}
            hint="All recorded bookings"
          />
        </Col>
        <Col sm={6} xl={3}>
          <StatCard
            icon={<FiShoppingBag size={22} />}
            label="Orders"
            value={loading ? "—" : orders.length}
            hint="Orders across reservations"
          />
        </Col>
        <Col sm={6} xl={3}>
          <StatCard
            icon={<FiClock size={22} />}
            label="Awaiting confirmation"
            value={loading ? "—" : pending}
            hint="Reservations to review"
          />
        </Col>
        <Col sm={6} xl={3}>
          <StatCard
            icon={<FiUsers size={22} />}
            label="Guests booked"
            value={loading ? "—" : guests}
            hint={confirmed + " confirmed reservations"}
          />
        </Col>
      </Row>
      <Row className="g-3 mb-4">
        <Col lg={6}>
          <BarList
            title="Reservation status"
            rows={reservationCounts}
            total={reservations.length}
          />
        </Col>
        <Col lg={6}>
          <BarList
            title="Order fulfilment status"
            rows={orderCounts}
            total={orders.length}
          />
        </Col>
      </Row>
      <Card className="dr-card border-0">
        <Card.Body>
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
            <div>
              <h5 className="mb-1">Recent reservations</h5>
              <small className="text-muted">
                Customer contact information for quick confirmation
              </small>
            </div>
            <Badge bg="light" text="dark">
              {recent.length} latest
            </Badge>
          </div>
          {loading ? (
            <p>Loading reservations...</p>
          ) : recent.length === 0 ? (
            <p className="text-muted mb-0">No reservation records yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Mobile</th>
                    <th>Date &amp; time</th>
                    <th>Table</th>
                    <th>Guests</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((r) => (
                    <tr key={r._id}>
                      <td className="fw-semibold">
                        {r.customer?.name || r.user_name || "Customer"}
                      </td>
                      <td>
                        {r.customer?.phone || r.user_phone ? (
                          <a
                            href={"tel:" + (r.customer?.phone || r.user_phone)}
                          >
                            <FiPhone className="me-1" />
                            {r.customer?.phone || r.user_phone}
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="text-nowrap">
                        {r.reservation_time
                          ? new Date(r.reservation_time).toLocaleString()
                          : "—"}
                      </td>
                      <td>{r.table_number || "—"}</td>
                      <td>{r.guest_count ?? "—"}</td>
                      <td>
                        <Badge
                          bg={
                            r.status === "CONFIRMED"
                              ? "success"
                              : r.status === "PENDING"
                                ? "warning"
                                : r.status === "CANCELLED"
                                  ? "danger"
                                  : "secondary"
                          }
                          text={r.status === "PENDING" ? "dark" : undefined}
                        >
                          {r.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
