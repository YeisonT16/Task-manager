'use client'

import { getSupabaseBrowserClient } from "@kit/supabase/browser-client";
import { type Subtask } from "../../../_lib/types/subtask.types";
import { SubtaksTable } from "./subtask-table";
import { useState } from "react";



export function SubtaskTableClient({ data } : { data: Subtask[] } ){

    const client = getSupabaseBrowserClient();
    const [subtasks, setSubtasks] = useState<Subtask[]>(data)
    const [updateSt, setUpdateSt] = useState<Subtask | null>(null)

    const updateSubtask = (subTaskId: string) => {
        setUpdateSt(null); //test
        const updateSubtask = subtasks.find(subtask => subtask.id === subTaskId) ?? null
        setUpdateSt(updateSubtask)
    }

    const onToggleComplete = async (subTaskId: string, completed: boolean) => {
        setSubtasks((prev => prev.map((subtask) => subtask.id === subTaskId ? {...subtask, completed} : subtask)))

        const { error } = await client.from('subtasks').update({completed}).eq('id', subTaskId)
        if (error) return console.error('Error updating subtask to completed', error)
    }




    return (
        <SubtaksTable 
            data={subtasks}
            subtaskEdit={updateSt}
            loading={false}
            onToggleComplete={onToggleComplete}
            onEdit={updateSubtask}
            /*onDelete={}*/

        />
    )
}