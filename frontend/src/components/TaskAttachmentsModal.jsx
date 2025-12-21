import { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, X } from 'lucide-react';

export default function TaskAttachmentsModal({ task, onClose }) {
    const [attachments, setAttachments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAttachments = async () => {
            try {
                // Fetch full task to get deep relationships (cronograma -> norma -> anexos)
                // The backend get_task was updated to include these.
                const res = await axios.get(`http://localhost:8000/tasks/${task.id}`);
                const fullTask = res.data;

                // Extract attachments from the norma associated with this task
                // Logic: Attachments are stored in NormaAttachment with task_id link
                let foundAttachments = [];
                // Use norma_info which is populated manually by the backend
                if (fullTask.norma_info && fullTask.norma_info.anexos) {
                    foundAttachments = fullTask.norma_info.anexos.filter(a => a.task_id === task.id);
                }

                setAttachments(foundAttachments);
            } catch (error) {
                console.error("Error fetching attachments", error);
            } finally {
                setLoading(false);
            }
        };

        if (task && task.id) {
            fetchAttachments();
        }
    }, [task]);

    const downloadFile = (url, filename) => {
        window.open(`http://localhost:8000/uploads/${url}`, '_blank');
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
            <div className="card" style={{ width: '500px', maxHeight: '80vh', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3>Adjuntos de Tarea</h3>
                    <button onClick={onClose} className="btn btn-ghost"><X size={20} /></button>
                </div>

                {loading ? <p>Cargando...</p> : (
                    attachments.length === 0 ? <p>No hay archivos adjuntos en esta tarea.</p> : (
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {attachments.map(a => (
                                <li key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #eee' }}>
                                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: '1rem' }}>
                                        <FileText size={16} style={{ display: 'inline', marginRight: '5px' }} />
                                        <span>{a.nombre}</span>
                                    </div>
                                    <button onClick={() => downloadFile(a.archivo_url, a.nombre)} className="btn btn-ghost" title="Descargar">
                                        <Download size={18} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )
                )}
            </div>
        </div>
    );
}

// Helper icon
import { FileText } from 'lucide-react';
