import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { Container, Nav, Button } from "react-bootstrap";
import {
  FiHome,
  FiCalendar,
  FiGrid,
  FiBookOpen,
  FiShoppingBag,
  FiBarChart2,
  FiLogOut,
  FiArrowLeft,
} from "react-icons/fi";
import { useAuthStore } from "../store/authStore";
import { authApi } from "../api";
import { toast } from "react-toastify";

const navItems = [
  { to: "/admin", icon: <FiHome />, label: "Dashboard", end: true },
  { to: "/admin/reservations", icon: <FiCalendar />, label: "Reservations" },
  { to: "/admin/tables", icon: <FiGrid />, label: "Tables" },
  { to: "/admin/menu", icon: <FiBookOpen />, label: "Menu" },
  { to: "/admin/orders", icon: <FiShoppingBag />, label: "Orders" },
  { to: "/admin/reports", icon: <FiBarChart2 />, label: "Reports" },
];
export default function AdminLayout() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
    } finally {
      logout();
      toast.success("Logged out");
      navigate("/login", { replace: true });
    }
  };
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar p-3">
        <div className="mb-4 px-2">
          <h5 className="text-white mb-0 fw-bold">🍽 DineReserve</h5>
          <small className="text-white-50">Admin Panel</small>
        </div>
        <Nav className="flex-column gap-1">
          {navItems.map((item) => (
            <Nav.Link
              key={item.to}
              as={NavLink}
              to={item.to}
              end={item.end}
              className="d-flex align-items-center gap-2 px-3 py-2"
            >
              {item.icon}
              {item.label}
            </Nav.Link>
          ))}
        </Nav>
        <div className="admin-sidebar-actions mt-auto pt-4 px-2">
          <div className="text-white-50 small mb-2">
            Signed in as
            <br />
            <strong className="text-white">{user?.name || user?.email}</strong>
          </div>
          <Button
            variant="outline-light"
            size="sm"
            className="w-100 mb-2"
            onClick={() => navigate("/")}
          >
            <FiArrowLeft className="me-1" />
            Back to Site
          </Button>
          <Button
            variant="outline-danger"
            size="sm"
            className="w-100"
            onClick={handleLogout}
          >
            <FiLogOut className="me-1" />
            Logout
          </Button>
        </div>
      </aside>
      <main className="admin-main flex-grow-1 bg-cream">
        <Container fluid className="py-4 px-3 px-md-4">
          <Outlet />
        </Container>
      </main>
    </div>
  );
}
