import { useEffect, useState } from 'react'
import { Container, Card, Badge, Row, Col, Button } from 'react-bootstrap'
import { reservationsApi, ordersApi } from '../../api'
import { useAuthStore } from '../../store/authStore'

export default function MyOrdersPage() {
  const user = useAuthStore((state) => state.user)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    if (!user?.id) return
    setLoading(true); setError('')
    try {
      const res = await reservationsApi.getByUser(user.id)
      const reservations = res?.data?.reservations || []
      const orderResponses = await Promise.all(reservations.map((r) => ordersApi.getByReservation(r._id).catch(() => ({ data: { orders: [] } }))))
      const merged = orderResponses.flatMap((response, index) => (response?.data?.orders || []).map((order) => ({ ...order, reservation_id: reservations[index]._id })))
      setOrders(merged)
    } catch (err) { setError(err?.response?.data?.message || 'Could not load orders.') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [user?.id])

  return <Container className="py-5">
    <h1 className="section-title">My Orders</h1><p className="text-muted mb-4">Orders linked to your reservations</p>
    <Button size="sm" variant="outline-primary" className="mb-3" onClick={load}>Refresh</Button>
    {error && <div className="alert alert-danger">{error}</div>}
    {loading ? <p>Loading orders...</p> : orders.length === 0 ? <p className="text-muted">No orders found. Orders appear here after they are placed against a reservation.</p> :
      <Row className="g-3">{orders.map((order) => <Col key={order._id} xs={12} lg={6}><Card className="dr-card border-0 h-100"><Card.Body>
        <div className="d-flex justify-content-between flex-wrap gap-2"><h5>Order #{order._id}</h5><Badge bg="secondary">{order.status}</Badge></div>
        <div className="small text-muted mb-2">Reservation: {order.reservation_id}</div>
        {(order.items || []).map((item, i) => <div key={item.item_id || i} className="d-flex justify-content-between small py-1"><span>{item.quantity} × {item.name || item.item_id}</span><span>{Number(item.price || 0).toFixed(2)}</span></div>)}
        <hr/><div className="fw-semibold">Total: {Number(order.total_amount || 0).toFixed(2)}</div>
      </Card.Body></Card></Col>)}</Row>}
  </Container>
}
