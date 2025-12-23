import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Search, FileText, Edit } from 'lucide-react';
import NormForm from '../components/NormForm';
import NormEditModal from '../components/NormEditModal';
import NormAttachmentsModal from '../components/NormAttachmentsModal';
import { useAuth } from '../context/AuthContext';

export default function Norms() {
    const [norms, setNorms] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingNorm, setEditingNorm] = useState(null);
    const [attachmentNorm, setAttachmentNorm] = useState(null);
    const [search, setSearch] = useState('');
    const { user } = useAuth();

    const fetchNorms = async () => {
        try {
            const response = await axios.get('http://localhost:8000/norms/');
            setNorms(response.data);
        } catch (error) {
            console.error("Error fetching norms", error);
        }
    };

    const handleStateChange = async (norm, newState) => {
        let motivo = null;
        if (newState === "Desestimada") {
            motivo = prompt("Ingrese el motivo de desestimación:");
            if (!motivo) return;
        }
        try {
            const formData = new FormData();
            formData.append('state', newState);
            if (motivo) formData.append('motivo', motivo);

            await axios.put(`http://localhost:8000/norms/${norm.id}/state`, formData);
            fetchNorms();
        } catch (error) {
            alert("Error: " + (error.response?.data?.detail || error.message));
        }
    };

    useEffect(() => {
        fetchNorms();
    }, []);

    const filteredNorms = norms.filter(norm =>
        norm.nombre.toLowerCase().includes(search.toLowerCase()) ||
        norm.codigo.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Gestión de Normas</h1>
                <button onClick={() => setShowModal(true)} className="btn btn-primary">
                    <Plus size={20} style={{ marginRight: '0.5rem' }} />
                    Nueva Norma
                </button>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Search size={20} color="var(--text-muted)" />
                    <input
                        placeholder="Buscar por código o nombre..."
                        className="input"
                        style={{ border: 'none', boxShadow: 'none' }}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Código Inter.</th>
                                <th>Nombre</th>
                                <th>Tipo</th>
                                <th>Vigencia</th>
                                <th>Estado</th>
                                <th>Archivo</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredNorms.map(norm => (
                                <tr key={norm.id}>
                                    <td style={{ fontWeight: '500' }}>{norm.codigo}</td>
                                    <td>{norm.codigo_interno}</td>
                                    <td>{norm.nombre}</td>
                                    <td>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '999px',
                                            fontSize: '0.75rem',
                                            background: norm.tipo === 'Externa' ? '#dbeafe' : '#fef3c7',
                                            color: norm.tipo === 'Externa' ? '#1e40af' : '#b45309'
                                        }}>
                                            {norm.tipo}
                                        </span>
                                    </td>
                                    <td>{new Date(norm.fecha_vigencia).toLocaleDateString()}</td>
                                    <td>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '999px',
                                            fontSize: '0.75rem',
                                            fontWeight: '600',
                                            display: 'inline-block',
                                            background: norm.estado === 'Nueva' ? '#d1fae5' :
                                                norm.estado === 'Cerrada' ? '#f3f4f6' :
                                                    norm.estado === 'Desestimada' ? '#fef9c3' : '#dbeafe',
                                            color: norm.estado === 'Nueva' ? '#065f46' :
                                                norm.estado === 'Cerrada' ? '#1f2937' :
                                                    norm.estado === 'Desestimada' ? '#854d0e' : '#1e40af'
                                        }}>
                                            {norm.estado}
                                        </span>
                                    </td>
                                    <td>
                                        {norm.archivo_principal_url || norm.anexos?.length > 0 ? (
                                            <button
                                                onClick={() => setAttachmentNorm(norm)}
                                                className="btn btn-ghost"
                                                style={{ padding: '0.25rem' }}
                                                title="Ver Archivos"
                                            >
                                                <FileText size={16} />
                                            </button>
                                        ) : '-'}
                                    </td>
                                    <td>
                                        {(user?.role === 'admin' || user?.role === 'gestor') && (
                                            <button onClick={() => setEditingNorm(norm)} className="btn btn-ghost" title="Editar"><Edit size={16} /></button>
                                        )}
                                        {norm.estado === "Nueva" && (user?.role === 'admin' || user?.role === 'gestor') && (
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button onClick={() => handleStateChange(norm, "Desestimada")} className="btn btn-ghost" style={{ fontSize: '0.75rem', color: '#ef4444' }}>Desestimar</button>
                                                <button onClick={() => handleStateChange(norm, "Cerrada")} className="btn btn-ghost" style={{ fontSize: '0.75rem', color: '#10b981' }}>Cerrar</button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {filteredNorms.length === 0 && (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                        No se encontraron normas.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <NormForm
                    onClose={() => setShowModal(false)}
                    onSuccess={() => {
                        setShowModal(false);
                        fetchNorms();
                    }}
                />
            )}

            {editingNorm && (
                <NormEditModal
                    norm={editingNorm}
                    onClose={() => setEditingNorm(null)}
                    onSuccess={() => { setEditingNorm(null); fetchNorms(); }}
                />
            )}

            {attachmentNorm && (
                <NormAttachmentsModal
                    norm={attachmentNorm}
                    onClose={() => setAttachmentNorm(null)}
                />
            )}
        </div>
    );
}
