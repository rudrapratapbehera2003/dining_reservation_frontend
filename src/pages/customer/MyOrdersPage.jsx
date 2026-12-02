import { Container, Card, Badge, Button, Row, Col } from 'react-bootstrap'

const PLACEHOLDER = [
  {
    id: 'ORD1234',
    date: 'Nov 19, 2026 · 7:30 PM',
    items: '2 × Truffle Pasta, 1 × Caesar Salad',
    status: 'Preparing',
  },
  {
    id: 'ORD1233',
    date: 'Nov 18, 2026 · 8:15 PM',
    items: '1 × Grilled Steak, 1 × Chocolate Cake',
    status: 'Delivered',
  },
]

const statusClass = {
  Preparing: 'badge-preparing',
  Delivered: 'badge-delivered',
  Pending: 'badge-pending',
}

const MyOrdersPage = () => {
  return (
    <Container className="py-5">
      <h1 className="section-title">My Orders</h1>
      <p className="text-muted mb-4">Track your food orders</p>

      <Row className="g-3">
        {PLACEHOLDER.map((o) => (
          <Col key={o.id} md={6}>
            <Card className="dr-card border-0">
              <Card.Body className="d-flex gap-3">
                <div
                  className="rounded"
                  style={{
                    width: 80,
                    height: 80,
                    background: '#f0e9d8',
                    flexShrink: 0,
                  }}
                />
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between">
                    <div>
                      <h6 className="mb-1">Order #{o.id}</h6>
                      <small className="text-muted d-block">{o.date}</small>
                      <small className="text-muted">{o.items}</small>
                    </div>
                    <Badge className={statusClass[o.status] || 'badge-pending'}>
                      {o.status}
                    </Badge>
                  </div>
                  <Button size="sm" variant="outline-primary" className="mt-3">
                    View Details
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  )
}

export default MyOrdersPage
