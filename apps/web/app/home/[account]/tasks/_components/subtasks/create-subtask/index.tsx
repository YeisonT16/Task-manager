'use client'

import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@kit/ui/collapsible";
import { Button } from "@kit/ui/button";
import { Trans } from "@kit/ui/trans";
import { CreateSubtaskForm } from "./form";

 type CreateSubtaskProps = {
    task_id: string;
    user_id: string;
 }

export function CreateSubtask({ task_id, user_id } : CreateSubtaskProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <Collapsible
            open={isOpen}
            onOpenChange={setIsOpen}
            className="flex flex-col w-"
        >
        <CollapsibleTrigger asChild>
            <Button 
            variant={'ghost'}
            size={'sm'}
            className="bg-emerald-500 text-white hover:bg-emerald-200"
            >
                <Trans i18nKey={'subtasks:newSubtask'} defaults={'New subtask'}/>
            </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
            <CreateSubtaskForm 
                task_id={task_id}
                onSuccess={() => setIsOpen(false)}
                user_id={user_id}
            />
        </CollapsibleContent>
        </Collapsible>
    )
}