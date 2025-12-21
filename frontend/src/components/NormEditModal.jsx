import { useState } from 'react';
import axios from 'axios';

export default function NormEditModal({ norm, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        codigo: norm.codigo,
        nombre: norm.nombre,
        texto: norm.texto,
        estado: norm.estado,
        motivo: norm.motivo_desestimacion || ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            data.append('codigo', formData.codigo);
            data.append('nombre', formData.nombre);
            data.append('texto', formData.texto);

            await axios.put(`http://localhost:8000/norms/${norm.id}`, data);

            // Separate call for state if changed
            if (formData.estado !== norm.estado) {
                const stateData = new FormData();
                stateData.append('state', formData.estado);
                if (formData.motivo) stateData.append('motivo', formData.motivo);
                await axios.put(`http://localhost:8000/norms/${norm.id}/state`, stateData);
            }

            alert("Norma actualizada");
            onSuccess();
        } catch (error) {
            alert("Error actualizando: " + (error.response?.data?.detail || error.message));
        }
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '100%', maxWidth: '500px' }}>
                <h2>Editar Norma</h2>
                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>

                    <div>
                        <label className="label">Código Interno (Sistema)</label>
                        <input className="input" value={norm.codigo_interno} disabled style={{ background: '#f3f4f6' }} />
                    </div>

                    <div>
                        <label className="label">Código Manual</label>
                        <input className="input" value={formData.codigo} onChange={e => setFormData({ ...formData, codigo: e.target.value })} />
                    </div>

                    <div>
                        <label className="label">Nombre</label>
                        <input className="input" value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} />
                    </div>

                    <div>
                        <label className="label">Texto / Descripción</label>
                        <textarea className="input" rows="3" value={formData.texto} onChange={e => setFormData({ ...formData, texto: e.target.value })} />
                    </div>

                    <div style={{ marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                        <label className="label">Estado</label>
                        <select className="input" value={formData.estado} onChange={e => setFormData({ ...formData, estado: e.target.value })}>
                            <option value="Nueva">Nueva</option>
                            <option value="Vigente">Vigente</option>
                            <option value="Desestimada">Desestimada</option>
                            <option value="Cerrada">Cerrada</option>
                        </select>
                    </div>

                    {formData.estado === "Desestimada" && (
                        <div>
                            <label className="label">Motivo Desestimación</label>
                            <textarea className="input" rows="2" value={formData.motivo} onChange={e => setFormData({ ...formData, motivo: e.target.value })} />
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'end', gap: '0.5rem' }}>
                        <button type="button" onClick={onClose} className="btn btn-ghost">Cancelar</button>
                        <button type="submit" className="btn btn-primary">Guardar Cambios</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
