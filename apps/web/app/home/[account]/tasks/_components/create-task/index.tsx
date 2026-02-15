'use client';

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger, DialogHeader } from "@kit/ui/dialog";
import { Button } from "@kit/ui/button";
import { Trans } from "@kit/ui/trans"
import { CreateTaskForm } from "./form";
import { ProjectsForTaskCreate } from "../../_lib/types/task.types";

interface CreateTaskProps {
    accountId: string;
    userId: string;
    projects: ProjectsForTaskCreate[];
}

export  function CreateTask({ accountId, userId, projects }: CreateTaskProps) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Trans i18nKey="tasks:createTask" defaults="Create Task" />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        <Trans i18nKey="tasks:createNewTask" defaults="Create New Task" />
                    </DialogTitle>
                </DialogHeader>
                <CreateTaskForm 
                    onSuccess={() => setOpen(false) } 
                    account_id={accountId}
                    user_id={userId}
                    projects={projects}
                    />
            </DialogContent>
        </Dialog>
    )
}

