import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Settings() {
    const [minutes, setMinutes] = useState(30);
    const [msg, setMsg] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await axios.get('http://localhost:8000/settings/token-expire');
                setMinutes(res.data.value);
            } catch (error) {
                console.error("Error fetching settings", error);
            }
        };
        fetchSettings();
    }, []);

    const handleSave = async () => {
        try {
            await axios.put('http://localhost:8000/settings/token-expire', { value: parseInt(minutes) });
            setMsg('Configuración guardada exitosamente.');
            setTimeout(() => setMsg(''), 3000);
        } catch (error) {
            console.error("Error saving settings", error);
            setMsg('Error al guardar.');
        }
    };

    return (
        <div style={{ maxWidth: '600px' }}>
            <h1>Configuración del Sistema</h1>

            <div className="card" style={{ marginTop: '2rem' }}>
                <h3>Seguridad</h3>
                <div style={{ marginTop: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>
                        Tiempo de expiración de sesión (minutos)
                    </label>
                    <input
                        type="number"
                        className="input"
                        value={minutes}
                        onChange={(e) => setMinutes(e.target.value)}
                        min="1"
                    />
                </div>
                <div style={{ marginTop: '1.5rem' }}>
                    <button onClick={handleSave} className="btn btn-primary">
                        Guardar Cambios
                    </button>
                </div>
                {msg && <p style={{ marginTop: '1rem', color: msg.includes('Error') ? 'red' : 'green' }}>{msg}</p>}
            </div>
        </div>
    );
}
