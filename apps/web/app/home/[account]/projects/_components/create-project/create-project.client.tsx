'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@kit/ui/dialog";
import { useState } from "react";
import { CreateFormProject } from "./create-form-project";
import { Trans } from "@kit/ui/trans";
import { Button } from "@kit/ui/button";

type CreateProjectClientProps = {
    accountId: string;
    userId: string;
}

export function CreateProjectClient({ accountId, userId }: CreateProjectClientProps) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Trans i18nKey="projects:createProject" defaults="Create Project" />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        <Trans i18nKey="projects:createNewProject" defaults="Create New Project" />
                    </DialogTitle>
                </DialogHeader>
                <CreateFormProject 
                    onSuccess={() => setOpen(false) } 
                    account_id={accountId}
                    user_id={userId}
                />
            </DialogContent>
        </Dialog>
    )
}