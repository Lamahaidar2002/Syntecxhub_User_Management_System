import { useState } from 'react';
import './App.css';

function App() {
    const [activePage, setActivePage] = useState("users");
    const [users, setUsers] = useState([]);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [credentials, setCredentials] = useState(null);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
const [editingId, setEditingId] = useState(null);
const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user"
});
const [message, setMessage] = useState("");
const [search, setSearch] = useState("");
const [roleFilter, setRoleFilter] = useState("all");

const filteredUsers = users.filter(user =>
    (
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase())
    ) &&
    (roleFilter === "all" || user.role === roleFilter)
);
    async function handleLogin(event) {
    event.preventDefault();
    setError("");

    try {
        const token = btoa(`${username}:${password}`);

        const response = await fetch("/users", {
            headers: {
                Authorization: `Basic ${token}`
            }
        });

        if (!response.ok) {
            throw new Error(
                response.status === 401
                    ? "Invalid username or password"
                    : "Unable to retrieve users"
            );
        }

        const data = await response.json();

        setUsers(data);
        setCredentials(token);
        setPassword("");

    } catch (error) {
        setError(error.message);
    }
}
function openAddForm() {
    setEditingId(null);
    setFormData({
        name: "",
        email: "",
        role: "user"
    });
    setError("");
    setMessage("");
    setShowForm(true);
}
function openEditForm(user) {
    setEditingId(user._id);
    setFormData({
        name: user.name,
        email: user.email,
        role: user.role
    });
    setError("");
    setMessage("");
    setShowForm(true);
}
async function handleSave(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
        const response = await fetch(
            editingId ? `/users/${editingId}` : "/users",
            {
                method: editingId ? "PUT" : "POST",
                headers: {
                    Authorization: `Basic ${credentials}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to save user");
        }

        if (editingId) {
            setUsers(previousUsers =>
                previousUsers.map(user =>
                    user._id === editingId ? data : user
                )
            );
            setMessage("User updated successfully");
        } else {
            setUsers(previousUsers => [...previousUsers, data]);
            setMessage("User created successfully");
        }

        setShowForm(false);

    } catch (error) {
        setError(error.message);
    }
}
async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this user?")) {
        return;
    }

    setError("");
    setMessage("");

    try {
        const response = await fetch(`/users/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Basic ${credentials}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete user");
        }

        setUsers(previousUsers =>
            previousUsers.filter(user => user._id !== id)
        );

        setMessage("User deleted successfully");

    } catch (error) {
        setError(error.message);
    }
}
function handleLogout() {
    setCredentials(null);
    setUsers([]);
    setUsername("");
    setPassword("");
    setShowForm(false);
    setError("");
    setMessage("");
}
    const totalUsers = users.length;

    const adminCount = users.filter(
        user => user.role === "admin"
    ).length;

    const userCount = users.filter(
        user => user.role === "user"
    ).length;

    if (!credentials) {
    return (
        <div className="login-page">
            <form className="login-card" onSubmit={handleLogin}>
                <h1>UserBase</h1>
                <p>Sign in to your management console</p>

                <label>Username</label>
                <input
                    type="text"
                    value={username}
                    onChange={event => setUsername(event.target.value)}
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    required
                />

                {error && <p className="error-message">{error}</p>}

                <button type="submit">Sign In</button>
            </form>
        </div>
    );
}

    return (
        <div className="app">

            <header className="navbar">
                <h2>UserBase</h2>
                <div className="navbar-actions">
    <span>Administrator</span>
    <button className="logout-button" onClick={handleLogout}>
        Sign Out
    </button>
</div>
            </header>

            <div className="layout">

                <aside className="sidebar">
                    <p>WORKSPACE</p>
                    <nav>
                        <a
    href="#overview"
    className={activePage === "overview" ? "active" : ""}
    onClick={() => setActivePage("overview")}
    >
    Overview
    </a>

    <a
    href="#users"
    className={activePage === "users" ? "active" : ""}
    onClick={() => setActivePage("users")}
    >
    Users
   </a>
              </nav>
                </aside>
        <main className="main-content">

               {message && <p className="success-message">{message}</p>}
{error && !showForm && <p className="error-message">{error}</p>}

{showForm && (
    <div className="modal-overlay">
        <form className="user-form" onSubmit={handleSave}>

            <h2>{editingId ? "Edit User" : "Add New User"}</h2>

            <label>Full Name</label>
            <input
                type="text"
                value={formData.name}
                onChange={event =>
                    setFormData({ ...formData, name: event.target.value })
                }
                required
            />

            <label>Email</label>
            <input
                type="email"
                value={formData.email}
                onChange={event =>
                    setFormData({ ...formData, email: event.target.value })
                }
                required
            />

            <label>Role</label>
            <select
                value={formData.role}
                onChange={event =>
                    setFormData({ ...formData, role: event.target.value })
                }
            >
                <option value="user">User</option>
                <option value="admin">Admin</option>
            </select>

            {error && <p className="error-message">{error}</p>}

            <div className="form-actions">
                <button
                    type="button"
                    className="cancel-button"
                    onClick={() => {
                        setShowForm(false);
                        setError("");
                    }}
                >
                    Cancel
                </button>

                <button type="submit" className="add-button">
                    Save User
                </button>
            </div>

        </form>
    </div>
)}

                    <section className="welcome" id="overview">
                        <p>MANAGEMENT CONSOLE</p>
                        <h1>User Management</h1>
                        <p>Manage user information and roles.</p>
                    </section>

                    <section className="statistics">

                        <div className="stat-card">
                            <p>Total Users</p>
                            <h2>{totalUsers}</h2>
                        </div>

                        <div className="stat-card">
                            <p>Administrators</p>
                            <h2>{adminCount}</h2>
                        </div>

                        <div className="stat-card">
                            <p>Regular Users</p>
                            <h2>{userCount}</h2>
                        </div>

                    </section>
      <section className="user-directory" id="users">

    <div className="directory-header">
        <h2>User Directory</h2>
<button className="add-button" onClick={openAddForm}>
    + Add User
</button>    </div>

<div className="directory-filters">
    <input
        type="search"
        placeholder="Search by name or email..."
        value={search}
        onChange={event => setSearch(event.target.value)}
    />

    <select
        value={roleFilter}
        onChange={event => setRoleFilter(event.target.value)}
    >
        <option value="all">All Roles</option>
        <option value="admin">Administrators</option>
        <option value="user">Regular Users</option>
    </select>
</div>

<table className="user-table">
    <thead>            <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Actions</th>
            </tr>
        </thead>

        <tbody>
            {filteredUsers.map(user => (
                <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                        <span className={`role ${user.role}`}>
                            {user.role}
                        </span>
                    </td>
                    <td>
<button className="edit-button" onClick={() => openEditForm(user)}>
    Edit
    </button>
<button className="delete-button" onClick={() => handleDelete(user._id)}>
    Delete
</button>                    </td>
                </tr>
            ))}
        </tbody>
    </table>

</section>

                </main>
            </div>
        </div>
    );
}
export default App;