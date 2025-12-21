import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash, Edit } from 'lucide-react';

export default function Users() {
    const [users, setUsers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ username: '', email: '', password: '', role_name: 'usuario', cargo: '' });
    const [editingId, setEditingId] = useState(null);

    const fetchUsers = async () => {
        try {
            const response = await axios.get('http://localhost:8000/users/');
            setUsers(response.data);
        } catch (error) {
            console.error("Error fetching users", error);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                // Update logic
                const { password, ...updateData } = formData;
                if (password) updateData.password = password; // Only send if changed
                await axios.put(`http://localhost:8000/users/${editingId}`, updateData);
            } else {
                await axios.post('http://localhost:8000/users/', formData);
            }
            setShowModal(false);
            setEditingId(null);
            setFormData({ username: '', email: '', password: '', role_name: 'usuario', cargo: '' });
            fetchUsers();
        } catch (error) {
            alert("Error al guardar usuario: " + (error.response?.data?.detail || error.message));
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("¿Eliminar usuario?")) return;
        try {
            await axios.delete(`http://localhost:8000/users/${id}`);
            fetchUsers();
        } catch (error) {
            alert("Error al eliminar");
        }
    };

    const handleEdit = (user) => {
        setFormData({
            username: user.username,
            email: user.email,
            password: '', // Don't show password
            role_name: user.role_name,
            cargo: user.cargo || ''
        });
        setEditingId(user.id);
        setShowModal(true);
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Gestión de Usuarios</h1>
                <button onClick={() => { setEditingId(null); setFormData({ username: '', email: '', password: '', role_name: 'usuario', cargo: '' }); setShowModal(true); }} className="btn btn-primary">
                    <Plus size={20} style={{ marginRight: '0.5rem' }} />
                    Nuevo Usuario
                </button>
            </div>

            <div className="card" style={{ padding: 0 }}>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Usuario</th>
                                <th>Email</th>
                                <th>Rol</th>
                                <th>Cargo</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td>{user.username}</td>
                                    <td>{user.email}</td>
                                    <td>{user.role_name}</td>
                                    <td>{user.cargo}</td>
                                    <td>{user.is_active ? 'Activo' : 'Inactivo'}</td>
                                    <td style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button onClick={() => handleEdit(user)} className="btn btn-ghost"><Edit size={16} /></button>
                                        <button onClick={() => handleDelete(user.id)} className="btn btn-ghost" style={{ color: '#ef4444' }}><Trash size={16} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '100%', maxWidth: '500px' }}>
                        <h2>{editingId ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
                        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
                            <input placeholder="Usuario" className="input" value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} required />
                            <input placeholder="Email" type="email" className="input" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                            <input placeholder="Contraseña (Dejar en blanco si no cambia)" type="password" className="input" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required={!editingId} />
                            <input placeholder="Cargo" className="input" value={formData.cargo} onChange={e => setFormData({ ...formData, cargo: e.target.value })} />
                            <select className="input" value={formData.role_name} onChange={e => setFormData({ ...formData, role_name: e.target.value })}>
                                <option value="usuario">Usuario</option>
                                <option value="gestor">Gestor</option>
                                <option value="auditor">Auditor</option>
                                <option value="admin">Admin</option>
                            </select>
                            <div style={{ display: 'flex', justifyContent: 'end', gap: '0.5rem' }}>
                                <button type="button" onClick={() => setShowModal(false)} className="btn btn-ghost">Cancelar</button>
                                <button type="submit" className="btn btn-primary">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
