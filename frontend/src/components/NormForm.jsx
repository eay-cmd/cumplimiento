import { useState } from 'react';
import axios from 'axios';

export default function NormForm({ onSuccess, onClose }) {
    const [formData, setFormData] = useState({
        tipo: 'Externa',
        codigo: '',
        nombre: '',
        texto: '',
        fecha_publicacion: '',
        fecha_vigencia: '',
        organismo_emisor: '',
        aprobado_por: ''
    });
    const [file, setFile] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => data.append(key, formData[key]));
            if (file) data.append('file', file);

            await axios.post('http://localhost:8000/norms/', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            onSuccess();
        } catch (error) {
            console.error("Error creating norm", error);
            alert("Error al crear la norma");
        }
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div className="card" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2>Nueva Norma</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
                    <div>
                        <label className="label">Tipo</label>
                        <select name="tipo" value={formData.tipo} onChange={handleChange} className="input">
                            <option value="Externa">Externa</option>
                            <option value="Interna">Interna</option>
                        </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label>Código</label>
                            <input name="codigo" value={formData.codigo} onChange={handleChange} className="input" required />
                        </div>
                        <div>
                            <label>Nombre</label>
                            <input name="nombre" value={formData.nombre} onChange={handleChange} className="input" required />
                        </div>
                    </div>

                    <div>
                        <label>Texto / Descripción</label>
                        <textarea name="texto" value={formData.texto} onChange={handleChange} className="input" rows="3" required />
                    </div>

                    {formData.tipo === 'Externa' ? (
                        <div>
                            <label>Organismo Emisor</label>
                            <input name="organismo_emisor" value={formData.organismo_emisor} onChange={handleChange} className="input" />
                        </div>
                    ) : (
                        <div>
                            <label>Aprobado Por</label>
                            <input name="aprobado_por" value={formData.aprobado_por} onChange={handleChange} className="input" />
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label>Fecha Publicación</label>
                            <input type="date" name="fecha_publicacion" value={formData.fecha_publicacion} onChange={handleChange} className="input" />
                        </div>
                        <div>
                            <label>Fecha Vigencia</label>
                            <input type="date" name="fecha_vigencia" value={formData.fecha_vigencia} onChange={handleChange} className="input" />
                        </div>
                    </div>

                    <div>
                        <label>Archivo Principal</label>
                        <input type="file" onChange={handleFileChange} className="input" />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                        <button type="button" onClick={onClose} className="btn btn-ghost">Cancelar</button>
                        <button type="submit" className="btn btn-primary">Guardar</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
