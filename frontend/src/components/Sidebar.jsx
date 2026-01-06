import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileText, CheckSquare, LogOut, Users, Settings, History } from 'lucide-react';
import { useAuth } from '../context/AuthContext';


export default function Sidebar() {
    const { logout, user } = useAuth();

    const navItems = [
        { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/norms', icon: FileText, label: 'Normas' },
        { to: '/tasks', icon: CheckSquare, label: 'Tareas' },
    ];

    if (user?.role === 'admin') {
        navItems.push({ to: '/users', icon: Users, label: 'Usuarios' });
        navItems.push({ to: '/access-logs', icon: History, label: 'Bitácora' });
        navItems.push({ to: '/settings', icon: Settings, label: 'Configuración' });
    }

    return (
        <div className="sidebar" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid #334155', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.25rem', color: 'white' }}>Cumplimiento</h2>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {user?.username} ({user?.role})
                </div>
            </div>

            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '0.75rem 1.5rem',
                            color: isActive ? 'white' : 'var(--text-muted)',
                            background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                            borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
                        })}
                    >
                        <item.icon size={20} />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div style={{ padding: '1.5rem', borderTop: '1px solid #334155' }}>
                <button
                    onClick={logout}
                    className="btn"
                    style={{ width: '100%', justifyContent: 'flex-start', gap: '0.75rem', color: '#f87171', background: 'transparent' }}
                >
                    <LogOut size={20} />
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </div>
    );
}
