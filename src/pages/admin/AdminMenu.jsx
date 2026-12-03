import { useEffect, useState } from "react";
import { Card, Table, Badge, Button, Modal, Form } from "react-bootstrap";
import { menuApi } from "../../api";

const EMPTY = {
  item_name: "",
  category: "Main Course",
  price: "",
  description: "",
  image_url: "",
  is_available: true,
};
export default function AdminMenu() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const r = await menuApi.getAll();
      setItems(r?.data?.menu_items || []);
    } catch (e) {
      setError(e?.response?.data?.message || "Unable to load menu items.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const openNew = () => {
    setEditing(null);
    setForm({ ...EMPTY });
    setShow(true);
  };
  const openEdit = (item) => {
    setEditing(item);
    setForm({
      ...EMPTY,
      ...item,
      price: String(item.price),
      item_name: item.item_name || "",
    });
    setShow(true);
  };
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      ...form,
      item_name: form.item_name.trim(),
      price: Number(form.price),
    };
    try {
      if (editing) await menuApi.updateItem(editing._id, payload);
      else await menuApi.createItem(payload);
      setShow(false);
      await load();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          Object.values(err?.response?.data?.errors || {})[0] ||
          "Unable to save menu item.",
      );
    } finally {
      setSaving(false);
    }
  };
  const remove = async (item) => {
    if (!window.confirm("Delete " + item.item_name + "?")) return;
    try {
      await menuApi.deleteItem(item._id);
      await load();
    } catch (e) {
      setError(e?.response?.data?.message || "Unable to delete menu item.");
    }
  };
  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="section-title mb-0">Menu Management</h2>
        <Button size="sm" onClick={openNew}>
          + Add Item
        </Button>
      </div>
      <Card className="dr-card border-0">
        <Card.Body>
          {error && <div className="alert alert-danger">{error}</div>}
          {loading ? (
            <p>Loading menu...</p>
          ) : (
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
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt=""
                          style={{
                            width: 48,
                            height: 48,
                            objectFit: "cover",
                            borderRadius: 8,
                          }}
                        />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>{item.item_name}</td>
                    <td>{item.category}</td>
                    <td>{Number(item.price).toFixed(2)}</td>
                    <td>
                      <Badge bg={item.is_available ? "success" : "secondary"}>
                        {item.is_available ? "Available" : "Unavailable"}
                      </Badge>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <Button
                          size="sm"
                          variant="outline-primary"
                          onClick={() => openEdit(item)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => remove(item)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
          {!loading && items.length === 0 && (
            <p className="text-muted mt-3 mb-0">No menu items configured.</p>
          )}
        </Card.Body>
      </Card>
      <Modal show={show} onHide={() => setShow(false)} centered>
        <Form onSubmit={save}>
          <Modal.Header closeButton>
            <Modal.Title>
              {editing ? "Edit Menu Item" : "Add Menu Item"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Item name</Form.Label>
              <Form.Control
                value={form.item_name}
                onChange={(e) =>
                  setForm({ ...form, item_name: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Control
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Price</Form.Label>
              <Form.Control
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Image URL (optional)</Form.Label>
              <Form.Control
                type="url"
                value={form.image_url}
                onChange={(e) =>
                  setForm({ ...form, image_url: e.target.value })
                }
              />
            </Form.Group>
            <Form.Check
              type="switch"
              label="Available for customers"
              checked={Boolean(form.is_available)}
              onChange={(e) =>
                setForm({ ...form, is_available: e.target.checked })
              }
            />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShow(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save item"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}
