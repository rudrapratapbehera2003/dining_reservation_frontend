import { useEffect, useState } from "react";
import { Row, Col, Card, Badge, Form, Button } from "react-bootstrap";
import { tablesApi } from "../../api";

const STATUSES = ["AVAILABLE", "HELD", "OCCUPIED", "MAINTENANCE"];
export default function AdminTables() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const r = await tablesApi.getAll();
      setTables(r?.data?.tables || []);
    } catch (e) {
      setError(e?.response?.data?.message || "Unable to load tables.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const update = async (id, status) => {
    try {
      await tablesApi.updateStatus(id, status);
      await load();
    } catch (e) {
      setError(e?.response?.data?.message || "Could not update table status.");
    }
  };
  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <h2 className="section-title mb-0">Table Management</h2>
        <Button size="sm" variant="outline-primary" onClick={load}>
          Refresh
        </Button>
      </div>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <p>Loading tables...</p>
      ) : tables.length === 0 ? (
        <p className="text-muted">No tables have been configured.</p>
      ) : (
        <Row className="g-3">
          {tables.map((t) => (
            <Col key={t._id} xs={12} sm={6} lg={4} xl={3}>
              <Card className="dr-card border-0 h-100">
                <Card.Body className="text-center">
                  <div className="fs-2 mb-2">🪑</div>
                  <h5>{t.table_number}</h5>
                  <div className="small text-muted mb-2">
                    {t.zone} · {t.min_capacity || 1}–{t.capacity} seats
                  </div>
                  <Badge
                    bg={
                      t.status === "AVAILABLE"
                        ? "success"
                        : t.status === "MAINTENANCE"
                          ? "danger"
                          : "secondary"
                    }
                  >
                    {t.status}
                  </Badge>
                  <Form.Select
                    className="mt-3"
                    size="sm"
                    value={t.status}
                    onChange={(e) => update(t._id, e.target.value)}
                    aria-label={"Status for " + t.table_number}
                  >
                    {STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </Form.Select>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
