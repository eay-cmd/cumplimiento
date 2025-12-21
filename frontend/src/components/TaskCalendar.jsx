import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

export default function TaskCalendar({ tasks }) {
    const events = tasks.map(task => ({
        id: task.id,
        title: task.descripcion,
        start: new Date(task.fecha_inicio),
        end: new Date(task.fecha_fin),
        allDay: true, // tasks are day-based mostly
        resource: task
    }));

    return (
        <div style={{ height: '600px', padding: '1rem', background: 'white', borderRadius: '0.5rem' }}>
            <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: '100%' }}
                onSelectEvent={event => alert(`Tarea: ${event.title}\nEstado: ${event.resource.estado}`)}
                eventPropGetter={(event) => {
                    const isOverdue = event.resource.estado !== 'Culminada' && new Date(event.end) < new Date();
                    return {
                        style: {
                            backgroundColor: isOverdue ? '#ef4444' : '#3b82f6', // Red if overdue, default blue
                        }
                    };
                }}
            />
        </div>
    );
}
