'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@kit/ui/dialog";
import { Trans } from "@kit/ui/trans";
import { UpdateTaskForm } from "./form";
import { Task } from "../../_lib/types/task.types";
import { If } from "@kit/ui/if";

interface UpdateTaskProps {
    open: boolean;
    task: Task | null;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function UpdateTask({ task, open, onOpenChange, onSuccess }: UpdateTaskProps) {

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        <Trans i18nKey="tasks:editTask" defaults="Edit Task" />
                    </DialogTitle>
                </DialogHeader>
                <If condition={task}>
                {(t) => (
                    <UpdateTaskForm
                    task={t} 
                    onSuccess={() => {
                        onOpenChange(false);
                        onSuccess?.();
                    }} 
                    />
                )
                }
                </If>
            </DialogContent>
        </Dialog>
    );
}