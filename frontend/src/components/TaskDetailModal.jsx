import { useState, useEffect } from 'react';
import axios from 'axios';

import { FileText } from 'lucide-react';
import TaskAttachmentsModal from './TaskAttachmentsModal';
import { useAuth } from '../context/AuthContext';

export default function TaskDetailModal({ task, onClose, onUpdate, isGestor }) {
    const [formData, setFormData] = useState({
        estado: task.estado,
        porcentaje_avance: task.porcentaje_avance,
        comentarios: '',
        prioridad: task.prioridad,
        fecha_fin: task.fecha_fin ? task.fecha_fin.split('T')[0] : '',
        fecha_inicio: task.fecha_inicio ? task.fecha_inicio.split('T')[0] : '', // Req 5
        responsable_id: task.responsable_id
    });
    const [users, setUsers] = useState([]);
    const [logs, setLogs] = useState([]);
    const [file, setFile] = useState(null);

    const { user } = useAuth();
    const isAuditor = user?.role === 'auditor';

    const [taskAttachmentsModal, setTaskAttachmentsModal] = useState(false);

    useEffect(() => {
        const fetchDetails = async () => {
            // Fetch Logs
            try {
                // If the backend returns logs inside task object, we can use that, 
                // but for fresh data, let's re-fetch the task specific data or endpoints.
                // Current backend `get_task` returns logs. 
                // We should re-fetch the task to get the latest logs including names.
                const taskRes = await axios.get(`http://localhost:8000/tasks/${task.id}`);
                setLogs(taskRes.data.logs || []);
            } catch (error) {
                console.error("Error fetching logs", error);
            }

            // Fetch Users if Gestor to populate dropdown
            if (isGestor) {
                try {
                    const usersRes = await axios.get('http://localhost:8000/users/');
                    const filteredUsers = usersRes.data.filter(u => u.role_name !== 'admin');
                    setUsers(filteredUsers);
                } catch (error) {
                    console.error("Error fetching users", error);
                }
            }
        };
        fetchDetails();
    }, [task.id, isGestor]);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) return;
        try {
            const fd = new FormData();
            fd.append('file', file);
            await axios.post(`http://localhost:8000/tasks/${task.id}/deliverables`, fd);
            alert("Archivo subido");
            onUpdate();
        } catch (e) {
            alert("Error subiendo archivo");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:8000/tasks/${task.id}`, formData);
            onUpdate();
        } catch (error) {
            console.error(error);
            alert("Error actualizando tarea");
        }
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h2>Detalle de Tarea</h2>
                    <button onClick={onClose} style={{ border: 'none', background: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                    <p><strong>Descripción:</strong> {task.descripcion}</p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label className="label">Estado</label>
                            {isGestor ? (
                                <select className="input" value={formData.estado} onChange={e => setFormData({ ...formData, estado: e.target.value })}>
                                    <option value="Creada">Creada</option>
                                    <option value="Asignada">Asignada</option>
                                    <option value="Suspendida">Suspendida</option>
                                    <option value="Culminada">Culminada</option>
                                </select>
                            ) : (
                                <input className="input" value={formData.estado} disabled />
                            )}
                        </div>
                        <div>
                            <label className="label">Responsable</label>
                            {isGestor ? (
                                <select className="input" value={formData.responsable_id || ''} onChange={e => setFormData({ ...formData, responsable_id: e.target.value })}>
                                    <option value="">Seleccione...</option>
                                    {users.map(u => (
                                        <option key={u.id} value={u.id}>{u.username}</option>
                                    ))}
                                </select>
                            ) : (
                                <input className="input" value={task.responsable ? task.responsable.username : (users.find(u => u.id == formData.responsable_id)?.username || '-')} disabled />
                            )}
                        </div>
                        <div>
                            <div>
                                <label className="label">Prioridad</label>
                                {isGestor ? (
                                    <select className="input" value={formData.prioridad} onChange={e => setFormData({ ...formData, prioridad: e.target.value })}>
                                        <option value="Alta">Alta</option>
                                        <option value="Media">Media</option>
                                        <option value="Baja">Baja</option>
                                    </select>
                                ) : <input className="input" value={formData.prioridad} disabled />}
                            </div>
                        </div>

                        <div>
                            <label className="label">Avance (%)</label>
                            <input
                                type="number"
                                min="0" max="100"
                                className="input"
                                value={formData.porcentaje_avance}
                                onChange={e => setFormData({ ...formData, porcentaje_avance: parseInt(e.target.value) })}
                                disabled={isGestor}
                            />
                        </div>

                        {isGestor && (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label className="label">Fecha Inicio</label>
                                    <input
                                        type="date"
                                        className="input"
                                        value={formData.fecha_inicio}
                                        onChange={e => setFormData({ ...formData, fecha_inicio: e.target.value })}
                                        disabled={isAuditor}
                                    />
                                </div>
                                <div>
                                    <label className="label">Fecha Fin</label>
                                    <input
                                        type="date"
                                        className="input"
                                        value={formData.fecha_fin}
                                        onChange={e => setFormData({ ...formData, fecha_fin: e.target.value })}
                                        disabled={isAuditor}
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="label">Agregar Comentario (Bitácora)</label>
                            <textarea
                                className="input"
                                rows="2"
                                value={formData.comentarios}
                                onChange={e => setFormData({ ...formData, comentarios: e.target.value })}
                            />
                        </div>

                        {isAuditor ? (
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <button type="button" onClick={onClose} className="btn btn-secondary">Cerrar</button>
                            </div>
                        ) : (
                            <div style={{ marginTop: '1rem' }}>
                                <button type="submit" className="btn btn-primary">Actualizar</button>
                            </div>
                        )}
                    </div>
                </form>

                <div style={{ marginTop: '2rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                    <h3>Archivos / Entregables</h3>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', alignItems: 'center' }}>
                        <button onClick={() => setTaskAttachmentsModal(true)} className="btn btn-ghost" style={{ display: 'flex', alignItems: 'center' }}>
                            <FileText size={18} style={{ marginRight: '0.5rem' }} /> Ver Adjuntos
                        </button>

                        {!isAuditor && (
                            <>
                                <div style={{ width: '1px', height: '20px', background: '#ccc', margin: '0 1rem' }}></div>
                                <input type="file" onChange={handleFileChange} className="input" style={{ width: 'auto' }} />
                                <button onClick={handleUpload} className="btn btn-secondary" disabled={!file}>Subir</button>
                            </>
                        )}
                    </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <h3>Bitácora de Cambios</h3>
                    {logs.length === 0 ? <p>No hay registros.</p> : (
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {logs.map(log => (
                                <li key={log.id} style={{ borderBottom: '1px solid #f0f0f0', padding: '0.5rem 0' }}>
                                    <small>{new Date(log.fecha).toLocaleString()} - <strong>{log.usuario?.username}</strong></small>
                                    <div>{log.cambio}</div>
                                    {log.comentario_usuario && <div style={{ fontStyle: 'italic', color: '#666' }}>"{log.comentario_usuario}"</div>}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {taskAttachmentsModal && (
                    <TaskAttachmentsModal
                        task={task}
                        onClose={() => setTaskAttachmentsModal(false)}
                    />
                )}
            </div>
        </div>
    );
}
