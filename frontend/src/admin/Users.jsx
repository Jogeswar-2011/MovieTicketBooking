
import React, { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import "./Manage.css";

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get("admin/users/");
      setUsers(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (err) {
      console.error(err);
      setError("Unable to retrieve users.");
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.phno.includes(search);

    const role = user.is_staff ? "Admin" : "Customer";

    const matchesRole = !roleFilter || role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="manage-page">

      <div className="manage-header">
        <div>
          <h1>Users Management</h1>
          <p>View all registered users and their details.</p>
        </div>

        <div className="user-count">
          Total Users: {users.length}
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="booking-filters">

        <input
          type="text"
          placeholder="Search by name, email or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="Customer">Customers</option>
          <option value="Admin">Admins</option>
        </select>

        <button
          onClick={() => {
            setSearch("");
            setRoleFilter("");
          }}
        >
          Clear Filters
        </button>

      </div>

      {/* USERS TABLE */}
      {loading ? (
        <p>Loading users...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : filteredUsers.length === 0 ? (
        <p>No users found.</p>
      ) : (

        <div className="table-container">
          <table className="booking-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone Number</th>
                <th>Role</th>
                <th>Joined Date</th>
                <th>Last Login</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.phno}</td>

                  <td>
                    <span className={`booking-status ${
                      user.is_staff ? "confirmed" : "pending"
                    }`}>
                      {user.is_staff ? "Admin" : "Customer"}
                    </span>
                  </td>

                  <td>
                    {new Date(user.date_joined).toLocaleDateString("en-IN")}
                  </td>

                  <td>
                    {user.last_login
                      ? new Date(user.last_login).toLocaleString("en-IN")
                      : "Never logged in"}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

    </div>
  );
}

export default Users;
