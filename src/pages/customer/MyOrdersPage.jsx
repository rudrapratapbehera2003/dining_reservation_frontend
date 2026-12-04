import { useEffect, useMemo, useState } from "react";
import { Container, Card, Badge, Row, Col, Button, Form } from "react-bootstrap";
import { Link } from "react-router-dom";
import { reservationsApi, ordersApi } from "../../api";
import { useAuthStore } from "../../store/authStore";
import SmartImage from "../../components/SmartImage";

const statusVariant = (status) => ({ PENDING: "warning", PREPARING: "info", SERVED: "primary", COMPLETED: "success", CANCELLED: "danger" })[status] || "secondary";

export default function MyOrdersPage() {
  const user = useAuthStore((state) => state.user);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const load = async () => {
    if (!user?.id) { setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const response = await reservationsApi.getByUser(user.id);
      const reservations = response?.data?.reservations || [];
      const orderResponses = await Promise.all(reservations.map((reservation) => ordersApi.getByReservation(reservation._id).catch(() => ({ data: { orders: [] } }))));
      const merged = orderResponses.flatMap((result, index) => (result?.data?.orders || []).map((order) => ({
        ...order,
        reservation_time: reservations[index].reservation_time,
        table_number: reservations[index].table_number || reservations[index].table?.table_number,
      })));
      setOrders(merged.sort((a, b) => new Date(b.created_at || b.reservation_time || 0) - new Date(a.created_at || a.reservation_time || 0)));
    } catch (err) { setError(err?.response?.data?.message || "Could not load orders."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [user?.id]);

  const recentOrders = useMemo(() => {
    const now = Date.now();
    return orders.filter((order) => {
      const date = new Date(order.created_at || order.reservation_time || 0).getTime();
      const withinPeriod = period === "ALL" || (period === "TODAY" && new Date(date).toDateString() === new Date().toDateString()) || (period === "7D" && now - date <= 7 * 86400000) || (period === "30D" && now - date <= 30 * 86400000);
      return withinPeriod && (status === "ALL" || order.status === status);
    });
  }, [orders, period, status]);

  return <Container className="py-5">
    <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div><h1 className="section-title mb-1">My Orders</h1><p className="text-muted mb-0">Your dining orders, dishes and order progress</p></div>
      <Button size="sm" variant="outline-primary" onClick={load}>Refresh</Button>
    </div>
    <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: 16, background: "linear-gradient(120deg,#123b2b,#23634a)", color: "white" }}>
      <Card.Body className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-4">
        <div><div className="small text-white-50">Recent Orders</div><h3 className="mb-1">{orders.length} orders</h3><div className="small text-white-50">Your latest order activity appears first</div></div>
        <Link to="/menu" className="btn btn-warning fw-semibold">Explore Menu →</Link>
      </Card.Body>
    </Card>
    <div className="d-flex flex-wrap gap-2 mb-4">
      <Form.Select size="sm" style={{ maxWidth: 170 }} value={period} onChange={(e) => setPeriod(e.target.value)}><option value="ALL">All time</option><option value="TODAY">Today</option><option value="7D">Last 7 days</option><option value="30D">Last 30 days</option></Form.Select>
      <Form.Select size="sm" style={{ maxWidth: 170 }} value={status} onChange={(e) => setStatus(e.target.value)}><option value="ALL">All statuses</option>{["PENDING","PREPARING","SERVED","COMPLETED","CANCELLED"].map((value) => <option key={value}>{value}</option>)}</Form.Select>
    </div>
    {error && <div className="alert alert-danger">{error}</div>}
    {loading ? <p>Loading orders...</p> : recentOrders.length === 0 ? <Card className="border-0 shadow-sm"><Card.Body className="text-center py-5"><h5>No orders found</h5><p className="text-muted">Try another date filter or browse the menu to place an order.</p><Link to="/menu" className="btn btn-primary">Browse Menu</Link></Card.Body></Card> :
      <Row className="g-3">{recentOrders.map((order) => <Col key={order._id} xs={12} lg={6}>
        <Card className="border-0 shadow-sm h-100 overflow-hidden" style={{ borderRadius: 16, borderLeft: order.status === "CANCELLED" ? "5px solid #dc3545" : "5px solid #d9a441" }}>
          <Card.Body className="p-4">
            <div className="d-flex justify-content-between flex-wrap gap-2 align-items-start mb-3">
              <div><h5 className="mb-1">Your order</h5><div className="small text-muted">{new Date(order.created_at || order.reservation_time).toLocaleString()} · Table {order.table_number || "—"}</div></div>
              <Badge bg={statusVariant(order.status)} text={order.status === "PENDING" ? "dark" : undefined}>{order.status}</Badge>
            </div>
            {(order.items || []).map((item, index) => <div key={item.item_id || index} className="d-flex align-items-center gap-3 py-2 border-top">
              <SmartImage src={item.image_url} alt={item.name || "Ordered dish"} fallback="" style={{ width: 68, height: 68, objectFit: "cover", borderRadius: 12, flexShrink: 0 }} />
              <div className="flex-grow-1"><strong>{item.name || "Menu item"}</strong><div className="small text-muted">{item.quantity} × {Number(item.price || 0).toFixed(2)}</div></div>
              <strong>{(Number(item.quantity || 0) * Number(item.price || 0)).toFixed(2)}</strong>
            </div>)}
            {order.status === "CANCELLED" && <div className="alert alert-danger py-2 mt-3 mb-0 small">This order has been cancelled.</div>}
            <div className="d-flex justify-content-between align-items-center border-top mt-3 pt-3"><span className="text-muted small">Order total</span><strong className="fs-5">{Number(order.total_amount || 0).toFixed(2)}</strong></div>
          </Card.Body>
        </Card>
      </Col>)}</Row>}
  </Container>;
}
