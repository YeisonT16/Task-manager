
import { useRouter } from "next/navigation";
import { Project } from "../../_lib/types/project.types";
import { ConfirmDeleteDialog } from "~/components/confirm-delete-dialog";
import { toast } from "@kit/ui/sonner";
import { DeleteProjectAction } from "../../_lib/server/actions.projects";
import { Trans } from "@kit/ui/trans";


type DeleteProjectProps = {
    project: Project;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function DeleteDialogProject({open, onOpenChange, project, onSuccess}: DeleteProjectProps) {

    const router = useRouter();

    const handleDelete = async () => {
       try {
            toast.promise(DeleteProjectAction({id: project.id, account_id: project.account_id, user_id: project.user_id}),  {
            loading: <Trans i18nKey="projects:deleting" defaults="Deleting project..."/>,
            success: <Trans i18nKey="projects:deleted" defaults="Project deleted successfully!"/>,
            error: <Trans i18nKey="projects:errorDeleting" defaults="There was an error deleting the project."/>,
        });
        onSuccess?.();
        router.refresh();
       } catch (error) {
            console.error('Error deleting project:', error);
       }
        
    }

    return (
        <ConfirmDeleteDialog 
            open={open}
            onOpenChange={onOpenChange}
            title={`Delete Project ${project.name}`}
            description={`Are you sure you want to delete the project ${project.name}? This action cannot be undone.`}
            onConfirm={handleDelete}
        />
    )
}