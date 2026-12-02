import { Row, Col, Card } from 'react-bootstrap'
import { FiCalendar, FiShoppingBag, FiUsers, FiStar } from 'react-icons/fi'

const StatCard = ({ icon, label, value, change }) => (
  <Card className="dr-card border-0 h-100">
    <Card.Body className="d-flex align-items-center gap-3">
      <div
        className="rounded-3 d-flex align-items-center justify-content-center"
        style={{
          width: 48,
          height: 48,
          backgroundColor: 'rgba(13,59,46,0.1)',
          color: 'var(--dr-primary)',
        }}
      >
        {icon}
      </div>
      <div>
        <small className="text-muted d-block">{label}</small>
        <h4 className="mb-0 fw-bold">{value}</h4>
        {change && (
          <small className="text-success">
            {change} vs last period
          </small>
        )}
      </div>
    </Card.Body>
  </Card>
)

const AdminDashboard = () => {
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="section-title mb-0">Admin Dashboard</h2>
          <small className="text-muted">Overview of your restaurant operations</small>
        </div>
        <select className="form-select form-select-sm" style={{ width: 140 }}>
          <option>Last 30 Days</option>
          <option>This Month</option>
          <option>This Year</option>
        </select>
      </div>

      <Row className="g-3 mb-4">
        <Col sm={6} xl={3}>
          <StatCard
            icon={<FiCalendar size={22} />}
            label="Total Reservations"
            value="248"
            change="+12%"
          />
        </Col>
        <Col sm={6} xl={3}>
          <StatCard
            icon={<FiShoppingBag size={22} />}
            label="Total Orders"
            value="342"
            change="+8%"
          />
        </Col>
        <Col sm={6} xl={3}>
          <StatCard
            icon={<FiUsers size={22} />}
            label="Total Customers"
            value="1,230"
            change="+5%"
          />
        </Col>
        <Col sm={6} xl={3}>
          <StatCard
            icon={<FiStar size={22} />}
            label="Avg Rating"
            value="4.8"
            change="+0.2"
          />
        </Col>
      </Row>

      <Row className="g-3">
        <Col lg={8}>
          <Card className="dr-card border-0">
            <Card.Body>
              <h5 className="mb-3">Reservation Trend</h5>
              <div
                className="d-flex align-items-center justify-content-center text-muted"
                style={{ height: 240 }}
              >
                Chart will be connected with real data later (Recharts)
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="dr-card border-0 h-100">
            <Card.Body>
              <h5 className="mb-3">Popular Dishes</h5>
              {[
                { name: 'Truffle Pasta', pct: 32 },
                { name: 'Margherita Pizza', pct: 28 },
                { name: 'Grilled Steak', pct: 24 },
              ].map((d) => (
                <div key={d.name} className="mb-3">
                  <div className="d-flex justify-content-between small mb-1">
                    <span>{d.name}</span>
                    <span className="fw-semibold">{d.pct}%</span>
                  </div>
                  <div className="progress" style={{ height: 6 }}>
                    <div
                      className="progress-bar"
                      style={{
                        width: `${d.pct}%`,
                        backgroundColor: 'var(--dr-primary)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default AdminDashboard
