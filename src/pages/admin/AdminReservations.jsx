import { useEffect, useMemo, useState } from "react";
import { Card, Table, Badge, Form, Button } from "react-bootstrap";
import { reservationsApi } from "../../api";
import SmartImage from "../../components/SmartImage";

const STATUSES = ["PENDING", "CONFIRMED", "SEATED", "COMPLETED", "CANCELLED"];
const badgeVariant = (status) =>
  ({
    PENDING: "warning",
    CONFIRMED: "success",
    SEATED: "primary",
    COMPLETED: "dark",
    CANCELLED: "danger",
  })[status] || "secondary";

export default function AdminReservations() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("ALL");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await reservationsApi.getAllAdmin();
      setRows(response?.data?.reservations || []);
    } catch (error) {
      setError(
        error?.response?.data?.message || "Unable to load reservations.",
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        const customer = r.customer || {};
        const searchable = [
          r._id,
          r.user_name,
          r.user_phone,
          r.user_email,
          customer.name,
          customer.phone,
          customer.email,
          r.table_number,
          r.status,
        ]
          .join(" ")
          .toLowerCase();
        const day = r.reservation_time ? new Date(r.reservation_time).toLocaleDateString("en-CA") : "";
        const today = new Date().toLocaleDateString("en-CA");
        const tomorrow = new Date(Date.now() + 86400000).toLocaleDateString("en-CA");
        const dateOk = dateFilter === "ALL" || (dateFilter === "TODAY" && day === today) || (dateFilter === "TOMORROW" && day === tomorrow) || (dateFilter === "PAST" && day < today) || (dateFilter === "UPCOMING" && day >= today);
        return (status === "ALL" || r.status === status) && dateOk && searchable.includes(search.toLowerCase());
      }),
    [rows, status, search, dateFilter],
  );

  const update = async (id, next) => {
    try {
      await reservationsApi.updateStatus(id, next);
      await load();
    } catch (error) {
      setError(
        error?.response?.data?.message ||
          "Could not update reservation status.",
      );
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="section-title mb-1">Reservation Management</h2>
          <small className="text-muted">
            Customer contact details and booking confirmation
          </small>
        </div>
        <Button size="sm" variant="outline-primary" onClick={load}>
          Refresh
        </Button>
      </div>
      <Card className="dr-card border-0">
        <Card.Body>
          <div className="d-flex flex-wrap gap-2 mb-3">
            <Form.Select
              size="sm"
              style={{ maxWidth: 180 }}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="ALL">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Form.Select>
            <Form.Select size="sm" style={{ maxWidth: 170 }} value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}><option value="ALL">All dates</option><option value="TODAY">Today</option><option value="TOMORROW">Tomorrow</option><option value="UPCOMING">Today onwards</option><option value="PAST">Past dates</option></Form.Select>
            <Form.Control
              size="sm"
              style={{ maxWidth: 320 }}
              placeholder="Search customer, mobile, email or table"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {error && <div className="alert alert-danger">{error}</div>}
          {loading ? (
            <p>Loading reservations...</p>
          ) : (
            <Table responsive hover className="align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Customer</th>
                  <th>Mobile / Email</th>
                  <th>Date &amp; Time</th>
                  <th>Table</th>
                  <th>Guests</th>
                  <th>Request</th>
                  <th>Status</th>
                  <th>Update</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const customer = r.customer || {};
                  const name = customer.name || r.user_name || "Customer";
                  const phone = customer.phone || r.user_phone || "";
                  const email = customer.email || r.user_email || "";
                  return (
                    <tr key={r._id}>
                      <td>
                        <strong>{name}</strong>
                        <div className="small text-muted">
                          Reservation booking
                        </div>
                      </td>
                      <td>
                        {phone ? (
                          <a
                            className="fw-semibold text-nowrap"
                            href={"tel:" + phone}
                          >
                            {phone}
                          </a>
                        ) : (
                          <span className="text-muted">No mobile saved</span>
                        )}
                        {email && (
                          <div className="small text-muted text-break">
                            {email}
                          </div>
                        )}
                      </td>
                      <td className="text-nowrap">
                        {r.reservation_time
                          ? new Date(r.reservation_time).toLocaleString()
                          : "—"}
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2"><SmartImage src={r.table?.image_url || r.table_design_url} alt={r.table_number || "Table"} fallback="" style={{ width: 44, height: 40, objectFit: "cover", borderRadius: 7 }} /><div><strong>{r.table_number || "—"}</strong>
                        {r.table?.zone && (
                          <div className="small text-muted">{r.table.zone}</div>
                        )}</div></div>
                      </td>
                      <td>{r.guest_count ?? "—"}</td>
                      <td className="small" style={{ minWidth: 150 }}>
                        {r.special_request || "—"}
                      </td>
                      <td>
                        <Badge
                          bg={badgeVariant(r.status)}
                          text={r.status === "PENDING" ? "dark" : undefined}
                        >
                          {r.status}
                        </Badge>
                      </td>
                      <td>
                        <Form.Select
                          size="sm"
                          value={r.status}
                          onChange={(e) => update(r._id, e.target.value)}
                          style={{ minWidth: 140 }}
                        >
                          {STATUSES.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </Form.Select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
          {!loading && filtered.length === 0 && (
            <p className="text-muted mt-3 mb-0">No reservations found.</p>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
