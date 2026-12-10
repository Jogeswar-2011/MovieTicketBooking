import React from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import "./Admin.css";

function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    navigate("/admin/login");
  };

  const menuItems = [
    { path: "/admin/dashboard", label: "Dashboard", icon: "▦" },
    { path: "/admin/movies", label: "Movies", icon: "🎬" },
    { path: "/admin/theatres", label: "Theatres", icon: "🏢" },
    { path: "/admin/screens", label: "Screens", icon: "🖥️" },
    { path: "/admin/showtimes", label: "Showtimes", icon: "🕒" },
    { path: "/admin/bookings", label: "Bookings", icon: "🎟️" },
    { path: "/admin/users", label: "Users", icon: "👥" },
    {path:"/admin/profile",label:"Profile",icon:"👤"}
  ];

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">
        <h2 className="admin-logo">
          FILMY<span>GASM</span>
        </h2>

        <p className="sidebar-heading">MAIN MENU</p>

        <nav className="admin-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={
                location.pathname === item.path ? "active" : ""
              }
            >
              {item.icon} {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <Link to="/">↗ View User Website</Link>
          <button onClick={logout}>Logout</button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>

    </div>
  );
}

export default AdminLayout;