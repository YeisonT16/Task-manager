'use client'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@kit/ui/table';
import { Trans } from '@kit/ui/trans';
import { Badge } from '@kit/ui/badge';
import { Button } from '@kit/ui/button';
import { If } from '@kit/ui/if';
import { Spinner } from '@kit/ui/spinner';
import { Eye, Pencil, Trash } from 'lucide-react';
import { Task} from '../../_lib/types/task.types';
import { PRIORITY_LABELS, PRIORITY_COLORS, formatDate, STATUS_COLORS, STATUS_OPTIONS} from '../../_lib/utils/task.utils';
import { Project } from '~/home/[account]/projects/_lib/types/project.types';



interface TasksTableProps {
    data: Task[];
    project?: Project[];
    count: number;
    loading: boolean;
    onEdit?: (taskId: string) => void;
    onDelete?: (taskId: string) => void;
    onDetail?: (taskId: string) => void
}


export function TasksTable({
    data,
    count,
    loading,
    project,

    onEdit,
    onDelete,
    onDetail,
}: TasksTableProps) {

    // Filtrar y mapear los datos para asegurar que solo se pasen tareas válidas
    const isOverdue = (task: Task) => {
        if (task.due_date) {
            const dueDate = new Date(task.due_date);
            const now = new Date();
            return dueDate < now && task.status !== 'completed';
        }
        return false;
    }
    
    return (
        <div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>
                            <Trans i18nKey={"tasks:completed"} defaults={"Status"}/>
                        </TableHead>
                        <TableHead>
                            <Trans i18nKey={"tasks:title"} defaults={"Title"}/>
                        </TableHead>
                        <TableHead>
                            <Trans i18nKey={"tasks:priority"} defaults={"Priority"}/>
                        </TableHead>
                        <TableHead>
                            <Trans i18nKey={"tasks:dueDate"} defaults={"Due Date"}/>
                        </TableHead>
                        <TableHead>
                            <Trans i18nKey={"project:ProjectName"} defaults={"Project Name"}/>
                        </TableHead>
                        <TableHead>
                            <Trans i18nKey={"tasks:createdAt"} defaults={"Created At"}/>
                        </TableHead>
                        <TableHead>
                            <Trans i18nKey={"tasks:actions"} defaults={"Actions"}/>
                        </TableHead>
                        
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <If condition={loading}>
                        <TableRow>
                            <TableCell colSpan={7} className="text-center py-8">
                                <Spinner />
                            </TableCell>
                        </TableRow>
                    </If>
                    <If condition={!loading && count > 0}>
                        {data.map((task) => (
                            <TableRow 
                                key={task.id}
                                className={task.status === 'completed' ? "opacity-60" : ""}
                            >
                                {/* Checkbox para marcar la tarea como completada */}
                                <TableCell>
                                    <Badge 
                                        variant="secondary"
                                        className={STATUS_COLORS[task.status]}
                                    >
                                        {STATUS_OPTIONS[task.status === 'completed' ? 2 : task.status === 'in_progress' ? 1 : 0]}
                                    </Badge>
                                </TableCell>
                                {/* Título y descripción de la tarea */}
                                <TableCell>
                                    <div className="space-y-1">
                                        <div className="font-medium">
                                            {task.title}
                                        </div>
                                        <If condition={task.description}>
                                            {(description) => (
                                                <div className="text-sm text-muted-foreground">
                                                    {description}
                                                </div>
                                            )}
                                        </If>
                                    </div>
                                </TableCell>
                                {/* Prioridad de la tarea */}
                                <TableCell>
                                    <Badge 
                                        variant="secondary"
                                        className={PRIORITY_COLORS[task.priority]}
                                    >
                                    {PRIORITY_LABELS[task.priority]}
                                    </Badge>
                                </TableCell>
                                {/* Fecha de vencimiento */}
                                <TableCell>
                                    <If condition={isOverdue(task)}>
                                        <div className="text-sm text-red-600 font-medium">
                                            {formatDate(task.due_date)}
                                        </div>
                                    </If>
                                    <If condition={!isOverdue(task)}>
                                        <div className="text-sm">
                                            {formatDate(task.due_date)}
                                        </div>
                                    </If>
                                </TableCell>
                                {/* Nombre del proyecto */}
                                
                                <TableCell>
                                    <div className="text-sm">
                                        {project?.find(p => p.id === task.project_id)?.name ?? '-'}
                                    </div>
                                </TableCell>
                                    
                                
                                {/* Fecha de creación */}
                                <TableCell>
                                    <div className="text-sm">
                                        {formatDate(task.created_at)}
                                    </div>
                                </TableCell>
                                {/* Acciones: Editar y Eliminar */}
                                <TableCell>
                                    <div className='flex items-center space-x-2'>
                                    <If condition={onEdit}>
                                        <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => onEdit?.(task.id)}
                                        >
                                            <Pencil className='h-4 w-4' />
                                        </Button>
                                    </If>
                                    <If condition={onDelete}>
                                            <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onDelete?.(task.id)}
                                            >
                                            <Trash className="h-4 w-4" />
                                            </Button>
                                    </If>
                                    <If condition={onDetail}>
                                            <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onDetail?.(task.id)}
                                            >
                                            <Eye className='h-4 w-4'/>
                                            </Button>
                                    </If>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </If>

                    <If condition={!loading && count === 0}>
                        <TableRow>
                            <TableCell colSpan={6} className="text-center">
                                No hay tareas disponibles
                            </TableCell>
                        </TableRow>
                    </If>
                </TableBody>
            </Table>
        </div>
    )
}