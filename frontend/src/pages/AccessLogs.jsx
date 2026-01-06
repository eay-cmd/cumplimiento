import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Download, Search, RefreshCw } from 'lucide-react';

export default function AccessLogs() {
    const [logs, setLogs] = useState([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchLogs = async (start = startDate, end = endDate) => {
        setLoading(true);
        try {
            const params = {};
            if (start) params.start_date = start;
            if (end) params.end_date = end;

            const response = await api.get('/logs/', { params });
            setLogs(response.data);
        } catch (error) {
            console.error("Error fetching logs", error);
            alert("Error cargando bitácora");
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const handleFilter = () => {
        fetchLogs();
    }

    const handleClear = () => {
        setStartDate('');
        setEndDate('');
        fetchLogs('', ''); // Fetch with cleared filters
    }

    const handleExport = async () => {
        try {
            const params = {};
            if (startDate) params.start_date = startDate;
            if (endDate) params.end_date = endDate;

            const response = await api.get('/logs/export', {
                params,
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `bitacora_accesos_${new Date().toISOString().slice(0, 10)}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error("Error exporting logs", error);
            alert("Error exportando a Excel");
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Bitácora de Accesos</h1>
                <button onClick={handleExport} className="btn btn-primary" style={{ gap: '0.5rem' }}>
                    <Download size={20} />
                    Exportar Excel
                </button>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Desde</label>
                    <input
                        type="date"
                        className="input"
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                    />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Hasta</label>
                    <input
                        type="date"
                        className="input"
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                    />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={handleFilter} className="btn btn-primary">
                        <Search size={18} style={{ marginRight: '0.5rem' }} />
                        Filtrar
                    </button>
                    <button onClick={handleClear} className="btn btn-ghost" title="Limpiar filtros">
                        <RefreshCw size={18} />
                    </button>
                </div>
            </div>

            <div className="card" style={{ padding: 0 }}>
                {loading ? (
                    <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Cargando...</div>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Usuario</th>
                                    <th>Rol</th>
                                    <th>Fecha</th>
                                    <th>IP Address</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map(log => (
                                    <tr key={log.id}>
                                        <td>{log.id}</td>
                                        <td>{log.usuario?.username || 'Unknown'}</td>
                                        <td>{log.usuario?.role_name || '-'}</td>
                                        <td>{new Date(log.fecha).toLocaleString()}</td>
                                        <td>{log.ip_address}</td>
                                    </tr>
                                ))}
                                {logs.length === 0 && (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                            No se encontraron registros
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
