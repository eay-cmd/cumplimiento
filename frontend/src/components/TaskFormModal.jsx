import { useState, useEffect } from 'react';
import axios from 'axios';

export default function TaskFormModal({ onClose, onSuccess }) {
    const [norms, setNorms] = useState([]);
    const [users, setUsers] = useState([]);
    const [formData, setFormData] = useState({
        descripcion: '',
        norma_id: '',
        responsable_id: '',
        fecha_inicio: '',
        fecha_fin: '',
        prioridad: 'Media'
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Req 8: Solo normas "Nueva"
                const normsRes = await axios.get('http://localhost:8000/norms/');
                const newNorms = normsRes.data.filter(n => n.estado === 'Nueva');
                setNorms(newNorms);

                const usersRes = await axios.get('http://localhost:8000/users/');
                const filteredUsers = usersRes.data.filter(u => u.role_name !== 'admin');
                setUsers(filteredUsers);
            } catch (error) {
                console.error("Error fetching data", error);
            }
        };
        fetchData();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // 1. Create Cronograma first (since Task needs cronograma_id per schema, or we simplify?)
            // The original schema had Task -> Cronograma. 
            // User request says "Al crear una tarea, se deberá seleccinar a que norma hace refeencia"
            // Let's create a Cronograma on the fly or find one? 
            // For simplicity: Create a Cronograma for this task-norm relation automatically.

            // POST /tasks/cronogramas
            const cronoRes = await axios.post('http://localhost:8000/tasks/cronogramas', {
                descripcion: "Cronograma para " + formData.descripcion,
                norma_id: parseInt(formData.norma_id)
            });

            const cronograma_id = cronoRes.data.id;

            // 2. Create Task
            await axios.post('http://localhost:8000/tasks/', {
                descripcion: formData.descripcion,
                fecha_inicio: formData.fecha_inicio,
                fecha_fin: formData.fecha_fin,
                prioridad: formData.prioridad,
                estado: 'Creada',
                porcentaje_avance: 0,
                cronograma_id: cronograma_id,
                responsable_id: parseInt(formData.responsable_id)
            });

            alert("Tarea creada exitosamente");
            onSuccess();
        } catch (error) {
            alert("Error creando tarea: " + (error.response?.data?.detail || error.message));
        }
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '100%', maxWidth: '500px' }}>
                <h2>Nueva Tarea</h2>
                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                    <div>
                        <label className="label">Norma Asociada (Solo Nuevas)</label>
                        <select className="input" value={formData.norma_id} onChange={e => setFormData({ ...formData, norma_id: e.target.value })} required>
                            <option value="">Seleccione una norma</option>
                            {norms.map(n => (
                                <option key={n.id} value={n.id}>{n.codigo} - {n.nombre}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="label">Descripción</label>
                        <input className="input" value={formData.descripcion} onChange={e => setFormData({ ...formData, descripcion: e.target.value })} required />
                    </div>

                    <div>
                        <label className="label">Responsable</label>
                        <select className="input" value={formData.responsable_id} onChange={e => setFormData({ ...formData, responsable_id: e.target.value })} required>
                            <option value="">Seleccione responsable</option>
                            {users.map(u => (
                                <option key={u.id} value={u.id}>{u.username} ({u.cargo || u.role_name})</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label className="label">Inicio</label>
                            <input type="date" className="input" value={formData.fecha_inicio} onChange={e => setFormData({ ...formData, fecha_inicio: e.target.value })} required />
                        </div>
                        <div>
                            <label className="label">Fin</label>
                            <input type="date" className="input" value={formData.fecha_fin} onChange={e => setFormData({ ...formData, fecha_fin: e.target.value })} required />
                        </div>
                    </div>

                    <div>
                        <label className="label">Prioridad</label>
                        <select className="input" value={formData.prioridad} onChange={e => setFormData({ ...formData, prioridad: e.target.value })}>
                            <option value="Alta">Alta</option>
                            <option value="Media">Media</option>
                            <option value="Baja">Baja</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'end', gap: '0.5rem' }}>
                        <button type="button" onClick={onClose} className="btn btn-ghost">Cancelar</button>
                        <button type="submit" className="btn btn-primary">Crear Tarea</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
