import { Project } from "../../_lib/types/project.types";
import { UpdateFormProject } from "./update-form-project";
import { If } from "@kit/ui/if";


type UpdateFormProjectClientProps = {
    project: Project | null;
    onSuccess: () => void;
    onCancel: () => void;
}

export function UpdateFormProjectClient({ project, onSuccess, onCancel }: UpdateFormProjectClientProps) {

    return (
        <If condition={project}>
            {(p) => (
                <UpdateFormProject 
                    project={p} 
                    onSuccess={onSuccess}
                    onCancel={onCancel}
                />
            )}
        </If>
    )
}