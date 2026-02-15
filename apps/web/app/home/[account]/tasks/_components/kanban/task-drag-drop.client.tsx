'use client'

import { useEffect, useMemo, useState } from "react";
import { TaskDnd, Columns } from "../../_lib/types/drag-drop.types";
import { DropResult } from "@hello-pangea/dnd";
import { TaskDragDrop } from "./task-drag-drop";
import { getSupabaseBrowserClient } from "@kit/supabase/browser-client";
import { TASK_STATUSES } from "../../constants/task.status";





type TaskDragDropLogicProps = {
    tasks: TaskDnd[];
    accountId: string;
}

const columnIdToStatus = (id: string) => {
    switch (id) {
        case TASK_STATUSES.TO_DO:
            return TASK_STATUSES.TO_DO;
        case TASK_STATUSES.IN_PROGRESS:
            return TASK_STATUSES.IN_PROGRESS;
        case TASK_STATUSES.COMPLETED:
            return TASK_STATUSES.COMPLETED;
        default:
            return null;
    }
};



export function TaskDragDropClient({ tasks, accountId }: TaskDragDropLogicProps) {
    console.log('[TaskDragDropClient] tasks prop', tasks);

    const supabase = useMemo(() => getSupabaseBrowserClient(), []);
    const [columns, setColumns] = useState<Columns>([]);

    useEffect(() => {
        setColumns([
            {
                id: TASK_STATUSES.TO_DO,
                title: 'To Do',
                tasks: tasks.filter((task) => task.status === TASK_STATUSES.TO_DO),
            },
        {
            id: TASK_STATUSES.IN_PROGRESS,
            title: 'In Progress',
            tasks: tasks.filter((task) => task.status === TASK_STATUSES.IN_PROGRESS),
        },
        {
            id: TASK_STATUSES.COMPLETED,
            title: 'Done',
            tasks: tasks.filter((task) => task.status === TASK_STATUSES.COMPLETED),
        },
        ]);
    }, [tasks]);

    const onDragEnd = async (result: DropResult) => {
        if(!result.destination) return;

        const { source, destination } = result;
        const start = columns.find((col) => col.id === source.droppableId)!;
        const finish = columns.find((col) => col.id === destination.droppableId)!;

        // Moving within the same column
        if (start.id === finish.id) {
            const updated = Array.from(start.tasks);
            const [moved] = updated.splice(source.index, 1);
            if(!moved) return;
            updated.splice(destination.index, 0, moved);

            
        setColumns((prev) => prev.map((col) => 
            col.id === start.id ? { ...col, tasks: updated } : col));
            return;
        }

        const nextStatus = columnIdToStatus(destination.droppableId);
        if(!nextStatus) return;

        //Rolling back in case of error
        const prevColums = columns.map(col => ({ ...col, tasks: [...col.tasks] }));



        const startTasks = Array.from(start.tasks);
        const [moved] = startTasks.splice(source.index, 1);
        if(!moved) return; 

        const finishTasks = Array.from(finish.tasks);
        const movedWithNewStatus = { ...moved, status: nextStatus as string };
        finishTasks.splice(destination.index, 0, movedWithNewStatus);

        setColumns((prev) => prev.map((col) => 
            col.id === start.id ? { ...col, tasks: startTasks } : col.id === finish.id ? { ...col, tasks: finishTasks } : col
            )
        );

        //persist change in the database
        const { error } = await supabase.rpc('update_task_status', {
            p_task_id: moved.id,
            p_account_id: accountId,
            p_new_status: nextStatus
            
        });

        if (error) {
            console.error('[TaskDragDropClient] update_task_status error', error);
            setColumns(prevColums);

       }
    };

    console.log('[TaskDragDropClient] columns state', columns);


    return(
        <TaskDragDrop  
            columns={columns} 
            onDragEnd={onDragEnd} />
    )
}