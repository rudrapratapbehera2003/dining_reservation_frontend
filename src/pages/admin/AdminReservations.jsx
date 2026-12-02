import { Card, Table, Badge, Button, Form, InputGroup } from 'react-bootstrap'
import { FiSearch, FiEdit2, FiTrash2 } from 'react-icons/fi'

const PLACEHOLDER = [
  { id: 1024, customer: 'Priya Doe', date: 'Nov 19, 7:30 PM', table: 'T1', status: 'Confirmed' },
  { id: 1023, customer: 'Amit Verma', date: 'Nov 19, 7:30 PM', table: 'T2', status: 'Pending' },
  { id: 1021, customer: 'Sneha Kapoor', date: 'Nov 18, 8:00 PM', table: 'T3', status: 'Cancelled' },
]

const statusBadge = {
  Confirmed: 'badge-confirmed',
  Pending: 'badge-pending',
  Cancelled: 'badge-cancelled',
}

const AdminReservations = () => {
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="section-title mb-0">Reservation Management</h2>
      </div>

      <Card className="dr-card border-0">
        <Card.Body>
          <div className="d-flex flex-wrap gap-2 mb-3">
            <Form.Select size="sm" style={{ width: 140 }}>
              <option>All Status</option>
              <option>Confirmed</option>
              <option>Pending</option>
              <option>Cancelled</option>
            </Form.Select>
            <Form.Select size="sm" style={{ width: 140 }}>
              <option>All Dates</option>
            </Form.Select>
            <InputGroup size="sm" style={{ width: 220 }}>
              <Form.Control placeholder="Search..." />
              <Button variant="outline-secondary">
                <FiSearch />
              </Button>
            </InputGroup>
          </div>

          <Table responsive hover className="align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Date & Time</th>
                <th>Table</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {PLACEHOLDER.map((r) => (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td>{r.customer}</td>
                  <td>{r.date}</td>
                  <td>{r.table}</td>
                  <td>
                    <Badge className={statusBadge[r.status]}>{r.status}</Badge>
                  </td>
                  <td>
                    <Button size="sm" variant="outline-primary" className="me-1">
                      <FiEdit2 />
                    </Button>
                    <Button size="sm" variant="outline-danger">
                      <FiTrash2 />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  )
}

export default AdminReservations
