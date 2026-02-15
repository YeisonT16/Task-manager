'use client';

import { Button } from "@kit/ui/button";
import { Trash } from "lucide-react";
import { DeleteTaskDialog } from "./form"
import { Task } from "../../_lib/types/task.types";


interface DeleteTaskProps {
    task: Task | null;
    onSuccess?: () => void;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function DeleteTask({ task, onSuccess, open, onOpenChange} : DeleteTaskProps) {
    if (!task) {
        return null;
    }

    return (
        <>
            <Button
                variant="ghost"          
                size="sm"
                onClick={() => onOpenChange(true)}
            >
                <Trash className="h-4 w-4" />
            </Button>
            <DeleteTaskDialog
                task={task}
                open={open}
                onOpenChange={onOpenChange}
                onSuccess={onSuccess}
            />
        </>
    )
}