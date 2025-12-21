import { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { List, Calendar as CalIcon, BarChart2, Download, Edit, Plus, ChevronDown, ChevronRight, Search } from 'lucide-react';
import TaskCalendar from '../components/TaskCalendar';
import TaskGantt from '../components/TaskGantt';
import TaskDetailModal from '../components/TaskDetailModal';
import TaskFormModal from '../components/TaskFormModal';
import { useAuth } from '../context/AuthContext';

export default function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [view, setView] = useState('list');
    const [selectedTask, setSelectedTask] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedNorms, setExpandedNorms] = useState({});
    const { user } = useAuth();

    const fetchTasks = async () => {
        try {
            const response = await axios.get('http://localhost:8000/tasks/');
            setTasks(response.data);
            // Default expand all
            // We can do this after grouping, or just init as empty object and treat missing key as collapsed or expanded?
            // Better to treat as collapsed by default or expanded? Let's say expanded.
        } catch (error) {
            console.error("Error fetching tasks", error);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const exportExcel = () => {
        const ws = XLSX.utils.json_to_sheet(tasks.map(t => ({
            ID: t.id,
            Descripción: t.descripcion,
            FechaInicio: t.fecha_inicio,
            FechaFin: t.fecha_fin,
            Estado: t.estado,
            Prioridad: t.prioridad,
            Avance: t.porcentaje_avance
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Tareas");
        XLSX.writeFile(wb, "reporte_tareas.xlsx");
    };

    const toggleExpand = (normaName) => {
        setExpandedNorms(prev => ({
            ...prev,
            [normaName]: !prev[normaName]
        }));
    };

    // Filter tasks first
    const filteredTasks = tasks.filter(task => {
        const norma = task.norma_info || (task.cronograma ? task.cronograma.norma : null);
        const normaName = norma ? `${norma.codigo} - ${norma.nombre}` : 'Sin Norma Asociada';
        const searchLower = searchTerm.toLowerCase();

        return (
            task.descripcion.toLowerCase().includes(searchLower) ||
            normaName.toLowerCase().includes(searchLower) ||
            (task.responsable && task.responsable.username.toLowerCase().includes(searchLower))
        );
    });

    const groupedTasks = filteredTasks.reduce((acc, task) => {
        const norma = task.norma_info || (task.cronograma ? task.cronograma.norma : null);
        const normaName = norma ? `${norma.codigo} - ${norma.nombre}` : 'Sin Norma Asociada';

        if (!acc[normaName]) acc[normaName] = [];
        acc[normaName].push(task);
        return acc;
    }, {});

    // Effect to expand all when filteredTasks changes (optional, but helps when searching)
    useEffect(() => {
        if (searchTerm) {
            const allKeys = Object.keys(groupedTasks).reduce((acc, key) => ({ ...acc, [key]: true }), {});
            setExpandedNorms(allKeys);
        } else {
            // If search cleared, maybe expand all initially? 
            // Or keep state. Let's keep state.
            // On initial load, we might want to expand all.
            if (Object.keys(expandedNorms).length === 0 && Object.keys(groupedTasks).length > 0) {
                const allKeys = Object.keys(groupedTasks).reduce((acc, key) => ({ ...acc, [key]: true }), {});
                setExpandedNorms(allKeys);
            }
        }
    }, [tasks, searchTerm]); // Simplify dependency


    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Seguimiento de Tareas</h1>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {(user?.role === 'admin' || user?.role === 'gestor') && (
                        <button onClick={() => setShowCreateModal(true)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center' }}>
                            <Plus size={20} style={{ marginRight: '0.5rem' }} /> Nueva Tarea
                        </button>
                    )}
                    <button onClick={exportExcel} className="btn btn-ghost" title="Exportar Excel">
                        <Download size={20} />
                    </button>
                    <button
                        className={`btn ${view === 'list' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setView('list')}
                    >
                        <List size={20} />
                    </button>
                    <button
                        className={`btn ${view === 'calendar' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setView('calendar')}
                    >
                        <CalIcon size={20} />
                    </button>
                    <button
                        className={`btn ${view === 'gantt' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setView('gantt')}
                    >
                        <BarChart2 size={20} />
                    </button>
                </div>
            </div>

            {view === 'list' && (
                <>
                    <div className="card" style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <Search size={20} color="var(--text-muted)" />
                        <input
                            className="input"
                            placeholder="Buscar tarea, responsable o norma..."
                            style={{ border: 'none', boxShadow: 'none', width: '100%' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="card" style={{ padding: 0 }}>
                        {Object.keys(groupedTasks).length === 0 ? (
                            <div style={{ padding: '2rem', textAlign: 'center' }}>No hay tareas que coincidan con la búsqueda.</div>
                        ) : (
                            Object.entries(groupedTasks).map(([normaName, gTasks]) => (
                                <div key={normaName}>
                                    <div
                                        style={{
                                            background: '#f9fafb',
                                            padding: '0.75rem 1rem',
                                            borderBottom: '1px solid #e5e7eb',
                                            fontWeight: 'bold',
                                            color: '#374151',
                                            display: 'flex',
                                            alignItems: 'center',
                                            cursor: 'pointer',
                                            userSelect: 'none'
                                        }}
                                        onClick={() => toggleExpand(normaName)}
                                    >
                                        {expandedNorms[normaName] ? <ChevronDown size={18} style={{ marginRight: '0.5rem' }} /> : <ChevronRight size={18} style={{ marginRight: '0.5rem' }} />}
                                        {normaName} <span style={{ marginLeft: 'auto', fontSize: '0.75rem', fontWeight: 'normal', color: '#6b7280' }}>{gTasks.length} tareas</span>
                                    </div>

                                    {expandedNorms[normaName] && (
                                        <div className="table-container">
                                            <table>
                                                <thead>
                                                    <tr>
                                                        <th>Descripción</th>
                                                        <th>Responsable</th>
                                                        <th>Prioridad</th>
                                                        <th>Avance</th>
                                                        <th>Inicio</th>
                                                        <th>Fin</th>
                                                        <th>Estado</th>
                                                        <th>Acciones</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {gTasks.map(task => {
                                                        const isOverdue = task.estado !== 'Culminada' && new Date(task.fecha_fin) < new Date();
                                                        return (
                                                            <tr key={task.id} style={{ background: isOverdue ? '#fee2e2' : 'inherit' }}>
                                                                <td>{task.descripcion}</td>
                                                                <td>{task.responsable ? task.responsable.username : '-'}</td>
                                                                <td>
                                                                    <span style={{
                                                                        color: task.prioridad === 'Alta' ? '#ef4444' : task.prioridad === 'Media' ? '#f59e0b' : '#10b981',
                                                                        fontWeight: '600'
                                                                    }}>
                                                                        {task.prioridad}
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <div style={{ background: '#e2e8f0', borderRadius: '4px', height: '8px', width: '100px', overflow: 'hidden' }}>
                                                                        <div style={{ width: `${task.porcentaje_avance}%`, background: 'var(--primary)', height: '100%' }}></div>
                                                                    </div>
                                                                    <span style={{ fontSize: '0.75rem' }}>{task.porcentaje_avance}%</span>
                                                                </td>
                                                                <td>{new Date(task.fecha_inicio).toLocaleDateString()}</td>
                                                                <td>{new Date(task.fecha_fin).toLocaleDateString()}</td>
                                                                <td>
                                                                    <span className="btn" style={{
                                                                        padding: '0.25rem 0.5rem',
                                                                        fontSize: '0.75rem',
                                                                        background: '#f3f4f6',
                                                                        cursor: 'default'
                                                                    }}>
                                                                        {task.estado}
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <button onClick={() => setSelectedTask(task)} className="btn btn-ghost"><Edit size={16} /></button>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </>
            )}

            {view === 'calendar' && <TaskCalendar tasks={tasks} />}
            {view === 'gantt' && <TaskGantt tasks={tasks} />}

            {selectedTask && (
                <TaskDetailModal
                    task={selectedTask}
                    onClose={() => setSelectedTask(null)}
                    onUpdate={() => { setSelectedTask(null); fetchTasks(); }}
                    isGestor={user?.role === 'gestor' || user?.role === 'admin'}
                />
            )}

            {showCreateModal && (
                <TaskFormModal
                    onClose={() => setShowCreateModal(false)}
                    onSuccess={() => { setShowCreateModal(false); fetchTasks(); }}
                />
            )}
        </div>
    );
}
