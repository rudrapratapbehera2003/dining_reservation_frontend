import { Card, Table, Badge, Button } from 'react-bootstrap'
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi'

const PLACEHOLDER = [
  { id: 1, name: 'Truffle Pasta', category: 'Main Course', price: 18.99, status: 'Available' },
]

const AdminMenu = () => {
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="section-title mb-0">Menu Management</h2>
        <Button variant="primary" size="sm">
          <FiPlus className="me-1" /> Add Item
        </Button>
      </div>

      <Card className="dr-card border-0">
        <Card.Body>
          <Table responsive hover className="align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {PLACEHOLDER.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div
                      className="rounded"
                      style={{ width: 48, height: 48, background: '#f0e9d8' }}
                    />
                  </td>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>${item.price.toFixed(2)}</td>
                  <td>
                    <Badge bg="success">{item.status}</Badge>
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

export default AdminMenu
