import { If } from "@kit/ui/if";
import { Subtask } from "../../../_lib/types/subtask.types";
import { UpdateSuptaskForm } from "./form";

interface UpdateSubtaskProps {
    subtask: Subtask | null;
    onSuccess: () => void
}

export function UpdateSubtask({ subtask, onSuccess }: UpdateSubtaskProps ){

    
    return(
        <If condition={subtask}>
            {
            (st) => (
                <UpdateSuptaskForm 
                    subtask={st}
                    onSuccess={onSuccess}
                />
            )
            }       
        </If>
    )
}