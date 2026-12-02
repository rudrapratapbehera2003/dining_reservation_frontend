import { Card, Table, Badge, Button } from 'react-bootstrap'
import { FiEdit2, FiTrash2 } from 'react-icons/fi'

const PLACEHOLDER = [
  { id: 'ORD1234', customer: 'John Doe', items: 'Pasta, Salad', status: 'Preparing' },
  { id: 'ORD1233', customer: 'Priya Sharma', items: 'Pizza', status: 'Delivered' },
  { id: 'ORD1232', customer: 'Amit Verma', items: 'Steak', status: 'Pending' },
]

const statusClass = {
  Preparing: 'badge-preparing',
  Delivered: 'badge-delivered',
  Pending: 'badge-pending',
}

const AdminOrders = () => {
  return (
    <div>
      <h2 className="section-title mb-4">Order Management</h2>

      <Card className="dr-card border-0">
        <Card.Body>
          <Table responsive hover className="align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {PLACEHOLDER.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.customer}</td>
                  <td>{o.items}</td>
                  <td>
                    <Badge className={statusClass[o.status]}>{o.status}</Badge>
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

export default AdminOrders
