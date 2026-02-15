'use client';
import { ConfirmDeleteDialog } from "../../../../../../components/confirm-delete-dialog";
import { toast } from "@kit/ui/sonner";
import { Trans } from "@kit/ui/trans";
import { deleteTaskAction } from "../../_lib/server/actions.task";
import { Task } from "../../_lib/types/task.types";
import { useRouter } from "next/navigation";

interface DeleteTaskDialogProps {
    task: Task;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function DeleteTaskDialog({ 
    task, 
    open, 
    onOpenChange, 
    onSuccess 
}: DeleteTaskDialogProps) {
    
    const router = useRouter();

    const handleDelete = async () => {
            try {
                toast.promise(deleteTaskAction({id: task.id, account_id: task.account_id, user_id: task.user_id}), {
                    loading: <Trans i18nKey="tasks:deleting" defaults="Deleting task..."/>,
                    success: <Trans i18nKey="tasks:deleted" defaults="Task deleted successfully!"/>,
                    error: <Trans i18nKey="tasks:errorDeleting" defaults="There was an error deleting the task."/>,
                });
                onSuccess?.();
                router.refresh();
            } catch (error) {
                console.error('Error deleting task:', error);
            }
        };
    
    return (
       <ConfirmDeleteDialog 
        open={open}
        onOpenChange={onOpenChange}
        title={<Trans i18nKey="tasks:deleteTask" defaults="Delete Task" />}
        description={
            <Trans 
                i18nKey="tasks:deleteTaskDescription" 
                defaults={`Are you sure you want to delete the task '${task.title}'? This action cannot be undone.`} 
                values={{ title: task.title }}
            />
        }
        confirmLabel={<Trans i18nKey="tasks:delete" defaults="Delete" />}
        cancelLabel={<Trans i18nKey="tasks:cancel" defaults="Cancel" />}
        onConfirm={handleDelete}
       />
    );
}