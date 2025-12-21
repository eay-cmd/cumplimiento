import { useState } from 'react';
import { Download, X, FileText } from 'lucide-react';

export default function NormAttachmentsModal({ norm, onClose }) {
    // Combine main file and attachments
    const urls = [];
    if (norm.archivo_principal_url) {
        urls.push({ name: 'Documento Principal', url: norm.archivo_principal_url, type: 'Principal' });
    }
    if (norm.anexos && norm.anexos.length > 0) {
        norm.anexos.forEach(a => {
            urls.push({ name: a.nombre, url: a.archivo_url, type: 'Anexo' });
        });
    }

    const downloadFile = (url, filename) => {
        // Open in new tab to view/download
        window.open(`http://localhost:8000/uploads/${url}`, '_blank');
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
            <div className="card" style={{ width: '500px', maxWidth: '90%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3>Archivos: {norm.codigo || norm.codigo_interno}</h3>
                    <button onClick={onClose} className="btn btn-ghost"><X size={20} /></button>
                </div>

                {urls.length === 0 ? (
                    <p>No hay archivos adjuntos.</p>
                ) : (
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {urls.map((file, idx) => (
                            <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderBottom: '1px solid #eee' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <FileText size={16} color="#666" />
                                    <div>
                                        <div style={{ fontWeight: 500 }}>{file.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#888' }}>{file.type}</div>
                                    </div>
                                </div>
                                <button
                                    className="btn btn-ghost"
                                    onClick={() => downloadFile(file.url, file.name)}
                                    title="Descargar"
                                >
                                    <Download size={18} />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                    <button onClick={onClose} className="btn btn-primary">Cerrar</button>
                </div>
            </div>
        </div>
    );
}
