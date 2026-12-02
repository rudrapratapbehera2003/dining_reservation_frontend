import { Container, Card, Badge, Button, Row, Col } from 'react-bootstrap'

const PLACEHOLDER = [
  {
    id: 1,
    date: 'Sat, Nov 22, 2026',
    time: '7:00 PM',
    table: 'T2',
    guests: 2,
    status: 'Confirmed',
  },
  {
    id: 2,
    date: 'Fri, Nov 28, 2026',
    time: '8:00 PM',
    table: 'T5',
    guests: 4,
    status: 'Confirmed',
  },
]

const MyReservationsPage = () => {
  return (
    <Container className="py-5">
      <h1 className="section-title">My Reservations</h1>
      <p className="text-muted mb-4">Track and manage your table bookings</p>

      <div className="d-flex gap-2 mb-4">
        <Button variant="primary" size="sm">
          Upcoming
        </Button>
        <Button variant="outline-secondary" size="sm">
          Past Bookings
        </Button>
      </div>

      <Row className="g-3">
        {PLACEHOLDER.map((r) => (
          <Col key={r.id} md={6}>
            <Card className="dr-card border-0">
              <Card.Body className="d-flex gap-3">
                <div
                  className="rounded"
                  style={{
                    width: 80,
                    height: 80,
                    background: 'linear-gradient(135deg, #0d3b2e, #1a5c47)',
                    flexShrink: 0,
                  }}
                />
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h6 className="mb-1">
                        {r.date} · {r.time}
                      </h6>
                      <small className="text-muted">
                        Table: {r.table} · {r.guests} Guests
                      </small>
                    </div>
                    <Badge className="badge-confirmed">{r.status}</Badge>
                  </div>
                  <div className="mt-3 d-flex gap-2">
                    <Button size="sm" variant="outline-primary">
                      View Details
                    </Button>
                    <Button size="sm" variant="outline-danger">
                      Cancel
                    </Button>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  )
}

export default MyReservationsPage
