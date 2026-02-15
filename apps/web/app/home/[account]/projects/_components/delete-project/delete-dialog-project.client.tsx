import { Button } from "@kit/ui/button";
import { Trash } from "lucide-react";
import { Project } from "../../_lib/types/project.types";
import { DeleteDialogProject } from "./delete-dialog-project";

type DeleteDialogProjectClientProps = {
    onOpenChange: (open: boolean) => void;
    open: boolean;
    project: Project | null;
    onSuccess?: () => void;
}

export function DeleteDialogProjectClient({onOpenChange, open, project, onSuccess}: DeleteDialogProjectClientProps) {
    if (!project) {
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
        <DeleteDialogProject 
            open={open}
            onOpenChange={onOpenChange}
            project={project}
            onSuccess={onSuccess}
        
        />
        </>
        
    )
}