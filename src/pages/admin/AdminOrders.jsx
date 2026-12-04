import { useEffect, useMemo, useState } from "react";
import { Card, Badge, Form, Button, Row, Col } from "react-bootstrap";
import { reservationsApi, ordersApi } from "../../api";

const STATUSES = ["PENDING", "PREPARING", "SERVED", "COMPLETED", "CANCELLED"];
const badgeVariant = (status) =>
  ({
    PENDING: "warning",
    PREPARING: "info",
    SERVED: "primary",
    COMPLETED: "success",
    CANCELLED: "danger",
  })[status] || "secondary";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("ALL");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await reservationsApi.getAllAdmin();
      const reservations = response?.data?.reservations || [];
      setOrders(
        reservations.flatMap((reservation) =>
          (reservation.orders || []).map((order) => ({
            ...order,
            reservation_id: reservation._id,
            reservation_time: reservation.reservation_time,
            table_number: reservation.table_number,
            guest_count: reservation.guest_count,
            customer: reservation.customer || {
              name: reservation.user_name,
              phone: reservation.user_phone,
              email: reservation.user_email,
            },
          })),
        ),
      );
    } catch (error) {
      setError(error?.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      orders.filter((order) => {
        const customer = order.customer || {};
        const items = (order.items || [])
          .map((item) => item.name || item.item_id)
          .join(" ");
        const query = [
          customer.name,
          customer.phone,
          customer.email,
          order.table_number,
          items,
          order.status,
        ]
          .join(" ")
          .toLowerCase();
        const day = order.reservation_time ? new Date(order.reservation_time).toLocaleDateString("en-CA") : "";
        const today = new Date().toLocaleDateString("en-CA");
        const tomorrow = new Date(Date.now() + 86400000).toLocaleDateString("en-CA");
        const dateOk = dateFilter === "ALL" || (dateFilter === "TODAY" && day === today) || (dateFilter === "TOMORROW" && day === tomorrow) || (dateFilter === "PAST" && day < today) || (dateFilter === "UPCOMING" && day >= today);
        return (status === "ALL" || order.status === status) && dateOk && query.includes(search.toLowerCase());
      }),
    [orders, search, status, dateFilter],
  );

  const update = async (id, nextStatus) => {
    try {
      await ordersApi.updateStatus(id, nextStatus);
      await load();
    } catch (error) {
      setError(
        error?.response?.data?.message || "Could not update order status.",
      );
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="section-title mb-1">Order Management</h2>
          <small className="text-muted">
            Customer contact, dishes and order fulfilment
          </small>
        </div>
        <Button size="sm" variant="outline-primary" onClick={load}>
          Refresh
        </Button>
      </div>
      <div className="d-flex flex-wrap gap-2 mb-3">
        <Form.Select
          size="sm"
          style={{ maxWidth: 180 }}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="ALL">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Form.Select>
        <Form.Select size="sm" style={{ maxWidth: 170 }} value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}><option value="ALL">All dates</option><option value="TODAY">Today</option><option value="TOMORROW">Tomorrow</option><option value="UPCOMING">Today onwards</option><option value="PAST">Past dates</option></Form.Select>
        <Form.Control
          size="sm"
          style={{ maxWidth: 320 }}
          placeholder="Search customer, mobile or dish"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <p>Loading orders...</p>
      ) : filtered.length === 0 ? (
        <Card className="dr-card border-0">
          <Card.Body className="text-muted">
            No orders have been placed yet.
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-3">
          {filtered.map((order) => {
            const customer = order.customer || {};
            const phone = customer.phone || "";
            return (
              <Col key={order._id} xs={12} xl={6}>
                <Card className="dr-card border-0 h-100">
                  <Card.Body>
                    <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                      <div>
                        <h5 className="mb-1">
                          {customer.name || "Customer order"}
                        </h5>
                        <div className="small text-muted">
                          Table {order.table_number || "—"} ·{" "}
                          {order.reservation_time
                            ? new Date(order.reservation_time).toLocaleString()
                            : "Reservation time unavailable"}
                        </div>
                      </div>
                      <Badge
                        bg={badgeVariant(order.status)}
                        text={order.status === "PENDING" ? "dark" : undefined}
                      >
                        {order.status}
                      </Badge>
                    </div>
                    <div className="d-flex flex-wrap align-items-center gap-3 small mb-3">
                      {phone ? (
                        <a className="fw-semibold" href={"tel:" + phone}>
                          Call {phone}
                        </a>
                      ) : (
                        <span className="text-muted">No mobile saved</span>
                      )}
                      {customer.email && (
                        <span className="text-muted text-break">
                          {customer.email}
                        </span>
                      )}
                      <span className="text-muted">
                        {order.guest_count || "—"} guests
                      </span>
                    </div>
                    <div className="d-flex flex-column gap-2">
                      {(order.items || []).map((item, index) => (
                        <div
                          key={item.item_id || index}
                          className="d-flex align-items-center gap-3 border-top pt-2"
                        >
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.name || "Ordered dish"}
                              loading="lazy"
                              style={{
                                width: 58,
                                height: 58,
                                objectFit: "cover",
                                borderRadius: 10,
                              }}
                              onError={(e) => {
                                e.currentTarget.style.visibility = "hidden";
                              }}
                            />
                          ) : (
                            <div
                              className="rounded bg-light d-flex align-items-center justify-content-center text-muted"
                              style={{ width: 58, height: 58 }}
                            >
                              Dish
                            </div>
                          )}
                          <div className="flex-grow-1">
                            <strong>{item.name || "Menu item"}</strong>
                            <div className="small text-muted">
                              {item.quantity} ×{" "}
                              {Number(item.price || 0).toFixed(2)}
                            </div>
                          </div>
                          <strong>
                            {(
                              Number(item.quantity || 0) *
                              Number(item.price || 0)
                            ).toFixed(2)}
                          </strong>
                        </div>
                      ))}
                    </div>
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 border-top mt-3 pt-3">
                      <strong>
                        Total: {Number(order.total_amount || 0).toFixed(2)}
                      </strong>
                      <Form.Select
                        size="sm"
                        value={order.status}
                        onChange={(e) => update(order._id, e.target.value)}
                        style={{ maxWidth: 165 }}
                      >
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </Form.Select>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </div>
  );
}
