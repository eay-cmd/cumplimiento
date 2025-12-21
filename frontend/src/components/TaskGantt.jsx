import { Chart } from "react-google-charts";

export default function TaskGantt({ tasks }) {
    if (!tasks || tasks.length === 0) {
        return <div className="card">No hay datos para el diagrama de Gantt.</div>;
    }

    // Group tasks by Norma
    const groupedTasks = tasks.reduce((acc, task) => {
        // Handle potentially missing nested data if loading failed or data is incomplete
        const norma = task.norma_info || (task.cronograma ? task.cronograma.norma : null);
        const normaName = norma ? `${norma.codigo} - ${norma.nombre}` : 'Sin Norma Asociada';

        if (!acc[normaName]) acc[normaName] = [];
        acc[normaName].push(task);
        return acc;
    }, {});

    const columns = [
        { type: "string", label: "Task ID" },
        { type: "string", label: "Task Name" },
        { type: "date", label: "Start Date" },
        { type: "date", label: "End Date" },
        { type: "number", label: "Duration" },
        { type: "number", label: "Percent Complete" },
        { type: "string", label: "Dependencies" },
    ];

    return (
        <div style={{ display: 'grid', gap: '2rem' }}>
            {Object.entries(groupedTasks).map(([normaName, gTasks]) => {
                const rows = gTasks.map(task => {
                    const start = new Date(task.fecha_inicio);
                    const end = new Date(task.fecha_fin);
                    const isOverdue = task.estado !== 'Culminada' && end < new Date();
                    const taskName = isOverdue ? `[VENCIDA] ${task.descripcion}` : (task.descripcion || "Tarea");

                    return [
                        String(task.id),
                        taskName,
                        start,
                        end,
                        null, // Duration
                        task.porcentaje_avance || 0,
                        null // Dependencies
                    ];
                });

                const data = [columns, ...rows];
                const height = 100 + (gTasks.length * 40); // Dynamic height

                return (
                    <div key={normaName} className="card">
                        <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>{normaName}</h3>
                        <div style={{ overflowX: 'auto' }}>
                            <Chart
                                chartType="Gantt"
                                width="100%"
                                height={height}
                                data={data}
                                options={{
                                    height: height,
                                    gantt: {
                                        trackHeight: 30,
                                        barCornerRadius: 4,
                                        criticalPathEnabled: false,
                                    },
                                }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
