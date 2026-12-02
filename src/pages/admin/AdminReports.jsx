import { Row, Col, Card, Form, Button, ListGroup } from 'react-bootstrap'

const AdminReports = () => {
  return (
    <div>
      <h2 className="section-title mb-4">Reports & Notifications</h2>

      <Row className="g-4">
        <Col lg={6}>
          <Card className="dr-card border-0">
            <Card.Body>
              <h5 className="mb-3">Generate Report</h5>
              <Form.Group className="mb-3">
                <Form.Label>Select Report Type</Form.Label>
                <Form.Select>
                  <option>Monthly Summary</option>
                  <option>Reservations Report</option>
                  <option>Orders Report</option>
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Select Date Range</Form.Label>
                <Form.Select>
                  <option>This Month</option>
                  <option>Last Month</option>
                  <option>Custom</option>
                </Form.Select>
              </Form.Group>
              <Button variant="primary">Generate</Button>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="dr-card border-0">
            <Card.Body>
              <h5 className="mb-3">Recent Notifications</h5>
              <ListGroup variant="flush">
                <ListGroup.Item className="px-0 d-flex align-items-start gap-2">
                  <span className="text-success">●</span>
                  <div>
                    <div>New reservation received</div>
                    <small className="text-muted">2 min ago</small>
                  </div>
                </ListGroup.Item>
                <ListGroup.Item className="px-0 d-flex align-items-start gap-2">
                  <span className="text-primary">●</span>
                  <div>
                    <div>Order #ORD1234 is ready</div>
                    <small className="text-muted">5 min ago</small>
                  </div>
                </ListGroup.Item>
                <ListGroup.Item className="px-0 d-flex align-items-start gap-2">
                  <span className="text-warning">●</span>
                  <div>
                    <div>Table T5 is available</div>
                    <small className="text-muted">10 min ago</small>
                  </div>
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default AdminReports
