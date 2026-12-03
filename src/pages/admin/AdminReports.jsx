import { useState } from "react";
import { Row, Col, Card, Form, Button } from "react-bootstrap";
import { reportsApi } from "../../api";

export default function AdminReports() {
  const now = new Date();
  const [year, setYear] = useState(String(now.getFullYear()));
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const download = async () => {
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const response = await reportsApi.downloadMonthlyExcel(
        Number(year),
        Number(month),
      );
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download =
        "Dining_Report_" + year + "_" + month.padStart(2, "0") + ".xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setFeedback({
        type: "success",
        message: "Monthly Excel report downloaded.",
      });
    } catch (e) {
      setFeedback({
        type: "danger",
        message:
          e?.response?.data?.message ||
          "Could not download report. Check admin access and backend logs.",
      });
    } finally {
      setBusy(false);
    }
  };
  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    setFeedback({ type: "", message: "" });
    try {
      const r = await reportsApi.emailMonthlyReport({
        email: email.trim(),
        year: Number(year),
        month: Number(month),
      });
      setFeedback({
        type: "success",
        message: r?.data?.message || "Report email request accepted.",
      });
    } catch (e) {
      setFeedback({
        type: "danger",
        message: e?.response?.data?.message || "Could not send report email.",
      });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <h2 className="section-title mb-4">Monthly Reports</h2>
      {feedback.message && (
        <div className={"alert alert-" + feedback.type}>{feedback.message}</div>
      )}
      <Row className="g-4">
        <Col lg={6}>
          <Card className="dr-card border-0 h-100">
            <Card.Body>
              <h5 className="mb-3">Download Excel report</h5>
              <p className="text-muted small">
                Generate the backend-supported monthly summary for reservations
                and orders.
              </p>
              <div className="row g-2 mb-3">
                <div className="col-6">
                  <Form.Label>Year</Form.Label>
                  <Form.Control
                    type="number"
                    min="2000"
                    max="2100"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                  />
                </div>
                <div className="col-6">
                  <Form.Label>Month</Form.Label>
                  <Form.Select
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        {new Date(2000, m - 1, 1).toLocaleString("en", {
                          month: "long",
                        })}
                      </option>
                    ))}
                  </Form.Select>
                </div>
              </div>
              <Button onClick={download} disabled={busy || !year || !month}>
                {busy ? "Working..." : "Download Excel"}
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="dr-card border-0 h-100">
            <Card.Body>
              <h5 className="mb-3">Email monthly report</h5>
              <p className="text-muted small">
                Ask the backend to generate and email the selected monthly
                report.
              </p>
              <Form onSubmit={send}>
                <Form.Group className="mb-3">
                  <Form.Label>Recipient email</Form.Label>
                  <Form.Control
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="recipient@example.com"
                  />
                </Form.Group>
                <Button type="submit" disabled={busy || !year || !month}>
                  {busy ? "Sending..." : "Email report"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
