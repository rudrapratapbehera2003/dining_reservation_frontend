import { useEffect, useMemo, useState } from "react";
import { Container, Card, Badge, Button, Row, Col } from "react-bootstrap";
import { reservationsApi } from "../../api";
import { useAuthStore } from "../../store/authStore";
import SmartImage from "../../components/SmartImage";

const MyReservationsPage = () => {
  const user = useAuthStore((state) => state.user);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("upcoming");

  const load = async () => {
    if (!user?.id) return;
    setLoading(true);
    setError("");
    try {
      const response = await reservationsApi.getByUser(user.id);
      setReservations(response?.data?.reservations || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load reservations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const visible = useMemo(
    () =>
      reservations.filter((r) => {
        const date = new Date(r.reservation_time);
        const past = date < new Date();
        return filter === "all" || (filter === "past" ? past : !past);
      }),
    [reservations, filter],
  );

  return (
    <Container className="py-5">
      <h1 className="section-title">My Reservations</h1>
      <p className="text-muted mb-4">Track and manage your table bookings</p>
      <div className="d-flex flex-wrap gap-2 mb-4">
        {["upcoming", "past", "all"].map((key) => (
          <Button
            key={key}
            size="sm"
            variant={filter === key ? "primary" : "outline-secondary"}
            onClick={() => setFilter(key)}
          >
            {key === "upcoming"
              ? "Upcoming"
              : key === "past"
                ? "Past Bookings"
                : "All"}
          </Button>
        ))}
        <Button size="sm" variant="outline-primary" onClick={load}>
          Refresh
        </Button>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <p>Loading reservations...</p>
      ) : visible.length === 0 ? (
        <p className="text-muted">No reservations found for this filter.</p>
      ) : (
        <Row className="g-3">
          {visible.map((r) => {
            const date = r.reservation_time
              ? new Date(r.reservation_time)
              : null;
            const status = String(r.status || "PENDING").toUpperCase();
            return (
              <Col key={r._id} xs={12} lg={6}>
                <Card className="dr-card border-0 h-100">
                  <Card.Body>
                    <div className="d-flex flex-wrap gap-3 align-items-start">
                      <SmartImage src={r.table_image_url || r.table?.image_url || r.table?.design_id} alt={`Table ${r.table_number || ""}`} fallback="" style={{ width: 132, height: 112, objectFit: "cover", borderRadius: 12 }} />
                      <div className="flex-grow-1 d-flex flex-wrap justify-content-between gap-2 align-items-start">
                      <div>
                        <h5 className="mb-1">
                          {date && !Number.isNaN(date.getTime())
                            ? date.toLocaleString()
                            : "Date unavailable"}
                        </h5>
                        <div className="text-muted small">
                          Table: {r.table_number || "—"} ·{" "}
                          {r.guest_count} guests
                        </div>
                        {r.special_request && (
                          <p className="small mt-2 mb-0">{r.special_request}</p>
                        )}
                      </div>
                      <Badge
                        bg={
                          status === "CONFIRMED"
                            ? "success"
                            : status === "CANCELLED"
                              ? "danger"
                              : "secondary"
                        }
                      >
                        {status}
                      </Badge>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </Container>
  );
};
export default MyReservationsPage;
