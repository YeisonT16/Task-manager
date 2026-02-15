'use client'

import { useState, useEffect } from 'react';

import { TasksTable } from './tasks-table';
import { UpdateTask } from '../update-task';
import { DeleteTask } from '../delete-task';
import type { Task } from '../../_lib/schemas/task';


import { useRouter, useParams } from 'next/navigation';


import { Project } from '~/home/[account]/projects/_lib/types/project.types';


export function TaskTableClient({
    data,
    project,
    count,
}: {
    data: Task[];
    project: Project[];
    count: number;
}) {
    const router = useRouter();
    const { account } = useParams<{account: string}>();

    
    const [tasks, setTasks] = useState<Task[]>(data);
    const [openUpdateTask, setOpenUpdateTask] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);

    const [openDeleteTask, setOpenDeleteTask] = useState(false);
    const [selectedTaskDelete, setSelectedTaskDelete] = useState<Task | null>(null);

     useEffect(() => {
    setTasks(data);
  }, [data]);

    const handleUpdateTask = (taskId: string) => {
        const task = tasks.find(task => task.id === taskId) ?? null;
        setSelectedTask(task);
        setOpenUpdateTask(true);
    }

    const handleDeleteTask = (taskId: string) => {
        const task = tasks.find(task => task.id === taskId) ?? null;
        setSelectedTaskDelete(task);
        setOpenDeleteTask(true);
    }

    const handleDeleteTaskSuccess = () => {
        if (selectedTaskDelete) {
            setTasks(prev => prev.filter(task => task.id !== selectedTaskDelete.id));
        }
        setOpenDeleteTask(false);
    }

    const handleDetailTask = (taskId: string) => {
        router.push(`/home/${account}/tasks/${encodeURIComponent(taskId)}`)
    }

    return (
        <>        
        <TasksTable 
            data={tasks}
            count={count}
            project={project}
            loading={false}
            
            onEdit={handleUpdateTask}
            onDelete={handleDeleteTask}
            onDetail={handleDetailTask}
            />

        <UpdateTask
        task={selectedTask}
        open={openUpdateTask}
        onOpenChange={setOpenUpdateTask}
        onSuccess={() => {
            setOpenUpdateTask(false);
            setSelectedTask(null);
        }}
        />
        
         <DeleteTask
        task={selectedTaskDelete}
        open={openDeleteTask}
        onOpenChange={setOpenDeleteTask}
        onSuccess={() => {
            setOpenDeleteTask(false);
            setSelectedTaskDelete(null);
            handleDeleteTaskSuccess();
        }}
        />
        </>
    )
}