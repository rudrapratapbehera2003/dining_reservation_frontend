import { Row, Col, Card, Badge } from 'react-bootstrap'

const TABLES = [
  { id: 'T1', capacity: 2, status: 'Available' },
  { id: 'T2', capacity: 4, status: 'Occupied' },
  { id: 'T3', capacity: 4, status: 'Available' },
  { id: 'T4', capacity: 6, status: 'Available' },
  { id: 'T5', capacity: 6, status: 'Available' },
  { id: 'T6', capacity: 8, status: 'Occupied' },
]

const AdminTables = () => {
  return (
    <div>
      <h2 className="section-title mb-4">Table Management</h2>

      <Row className="g-3">
        {TABLES.map((t) => (
          <Col key={t.id} xs={6} md={4} lg={3}>
            <Card className="dr-card border-0 text-center h-100">
              <Card.Body>
                <div className="fs-2 mb-2">🪑</div>
                <h5 className="mb-1">{t.id}</h5>
                <small className="text-muted d-block mb-2">{t.capacity} People</small>
                <Badge
                  bg={t.status === 'Available' ? 'success' : 'secondary'}
                >
                  {t.status}
                </Badge>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  )
}

export default AdminTables
