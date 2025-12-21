import { useEffect, useState } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

export default function Dashboard() {
    const [stats, setStats] = useState({
        total_norms: 0,
        total_tasks: 0,
        pending_tasks: 0,
        suspended_tasks: 0,
        completed_tasks: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await axios.get('http://localhost:8000/dashboard/stats');
                setStats(response.data);
            } catch (error) {
                console.error("Error fetching stats", error);
            }
        };
        fetchStats();
    }, []);

    const data = {
        labels: ['Pendientes', 'Suspendidas', 'Completadas'],
        datasets: [
            {
                label: 'Tareas',
                data: [stats.pending_tasks, stats.suspended_tasks, stats.completed_tasks],
                backgroundColor: ['#f59e0b', '#ef4444', '#10b981'], // Yellow, Red, Green
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Estado de Tareas',
            },
        },
    };

    return (
        <div>
            <h1 style={{ marginBottom: '2rem' }}>Dashboard</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="card">
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Normas</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{stats.total_norms}</p>
                </div>
                <div className="card">
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Tareas</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{stats.total_tasks}</p>
                </div>
                <div className="card">
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Pendientes</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>{stats.pending_tasks}</p>
                </div>
                <div className="card">
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Suspendidas</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ef4444' }}>{stats.suspended_tasks}</p>
                </div>
                <div className="card">
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Completadas</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{stats.completed_tasks}</p>
                </div>
            </div>

            <div className="card" style={{ maxWidth: '700px' }}>
                <Bar options={options} data={data} />
            </div>
        </div>
    );
}
