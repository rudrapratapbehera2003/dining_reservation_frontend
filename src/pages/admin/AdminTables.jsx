import { useEffect, useState } from "react";
import { Row, Col, Card, Badge, Form, Button, Modal } from "react-bootstrap";
import { tablesApi } from "../../api";
import SmartImage from "../../components/SmartImage";

const STATUSES = ["AVAILABLE", "HELD", "OCCUPIED", "MAINTENANCE"];
const EMPTY = { table_number: "", zone: "Main Hall", capacity: "4", min_capacity: "1", shape: "RECTANGLE", design_id: "" };

export default function AdminTables() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true); setError("");
    try { const response = await tablesApi.getAll(); setTables(response?.data?.tables || []); }
    catch (e) { setError(e?.response?.data?.message || "Unable to load tables."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const update = async (id, status) => {
    try { await tablesApi.updateStatus(id, status); await load(); }
    catch (e) { setError(e?.response?.data?.message || "Could not update table status."); }
  };
  const create = async (event) => {
    event.preventDefault(); setSaving(true); setError("");
    try {
      await tablesApi.createTable({
        ...form,
        capacity: Number(form.capacity),
        min_capacity: Number(form.min_capacity),
        design_id: form.design_id.trim(),
        image_url: form.design_id.trim()
      });
      setShowCreate(false); setForm(EMPTY); await load();
    } catch (e) {
      setError(e?.response?.data?.message || Object.values(e?.response?.data?.errors || {})[0] || "Could not create table.");
    } finally { setSaving(false); }
  };

  return <div>
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div><h2 className="section-title mb-1">Table Management</h2><small className="text-muted">Create tables, add images and manage availability</small></div>
      <div className="d-flex gap-2"><Button size="sm" variant="outline-primary" onClick={load}>Refresh</Button><Button size="sm" onClick={() => setShowCreate(true)}>+ Create Table</Button></div>
    </div>
    {error && <div className="alert alert-danger">{error}</div>}
    {loading ? <p>Loading tables...</p> : tables.length === 0 ? <p className="text-muted">No tables have been configured.</p> :
      <Row className="g-3">{tables.map((table) => <Col key={table._id} xs={12} sm={6} lg={4} xl={3}>
        <Card className="dr-card border-0 h-100 overflow-hidden">
          <SmartImage src={table.image_url || table.design_id} alt={table.table_number} fallback="" style={{ width: "100%", height: 170, objectFit: "cover" }} />
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center gap-2"><h5 className="mb-1">{table.table_number}</h5><Badge bg={table.status === "AVAILABLE" ? "success" : table.status === "MAINTENANCE" ? "danger" : "secondary"}>{table.status}</Badge></div>
            <div className="small text-muted mb-3">{table.zone} · {table.capacity} labelled seats</div>
            <Form.Select size="sm" value={table.status} onChange={(e) => update(table._id, e.target.value)} aria-label={"Status for " + table.table_number}>
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </Form.Select>
          </Card.Body>
        </Card>
      </Col>)}</Row>}
    <Modal show={showCreate} onHide={() => setShowCreate(false)} centered>
      <Form onSubmit={create}>
        <Modal.Header closeButton><Modal.Title>Create Table</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3"><Form.Label>Table number</Form.Label><Form.Control value={form.table_number} onChange={(e) => setForm({ ...form, table_number: e.target.value })} placeholder="T01" required /></Form.Group>
          <Form.Group className="mb-3"><Form.Label>Zone / section</Form.Label><Form.Control value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} required /></Form.Group>
          <Row><Col><Form.Group className="mb-3"><Form.Label>Labelled capacity</Form.Label><Form.Control type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} required /></Form.Group></Col><Col><Form.Group className="mb-3"><Form.Label>Minimum capacity</Form.Label><Form.Control type="number" min="1" value={form.min_capacity} onChange={(e) => setForm({ ...form, min_capacity: e.target.value })} required /></Form.Group></Col></Row>
          <Form.Group className="mb-3"><Form.Label>Table shape</Form.Label><Form.Select value={form.shape} onChange={(e) => setForm({ ...form, shape: e.target.value })}><option>RECTANGLE</option><option>ROUND</option><option>SQUARE</option><option>OVAL</option></Form.Select></Form.Group>
          <Form.Group className="mb-2"><Form.Label>Public Google Drive image link or image URL</Form.Label><Form.Control type="url" value={form.design_id} onChange={(e) => setForm({ ...form, design_id: e.target.value })} placeholder="https://drive.google.com/file/d/..." /></Form.Group>
          <small className="text-muted">For Google Drive, set General access to “Anyone with the link – Viewer”.</small>
        </Modal.Body>
        <Modal.Footer><Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? "Creating..." : "Create Table"}</Button></Modal.Footer>
      </Form>
    </Modal>
  </div>;
}
