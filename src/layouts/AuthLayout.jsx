import React from "react";
import { Outlet } from "react-router-dom";

export default function AuthLayout({ children }) {
  return <div className="min-vh-100">{children || <Outlet />}</div>;
}
