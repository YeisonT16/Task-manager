import { Form, FormControl, FormField, FormItem } from "@kit/ui/form";
import { useForm } from "react-hook-form";
import {UpdateSubtaskFormSchema ,UpdateSubtaskFormData } from "../../../_lib/schemas/update-subtask";
import { zodResolver } from "@hookform/resolvers/zod";
import { Subtask } from "../../../_lib/types/subtask.types";
import { useTransition } from "react";
import { toast } from "@kit/ui/sonner";
import { updateSuptaskAction } from "../../../_lib/server/actions.subtask";
import { Trans } from "@kit/ui/trans";
import { Input } from "@kit/ui/input";
import { Checkbox } from "@kit/ui/checkbox";
import { Button } from "@kit/ui/button";


interface EditSubtaskProps {
    subtask: Subtask;
    onSuccess: () => void;
}

export function UpdateSuptaskForm( {subtask, onSuccess} : EditSubtaskProps ){

    const [isPending, startTransition] = useTransition()


    const form = useForm<UpdateSubtaskFormData>({
        resolver: zodResolver(UpdateSubtaskFormSchema),
        defaultValues: {
            id: subtask.id,
            title: subtask.title,
            description: subtask.description,
            completed: subtask.completed
        } 
    })

    const onSubmit = (data: UpdateSubtaskFormData) => {
        startTransition(async () => {
            try {
                    toast.promise(updateSuptaskAction({...data, task_id: subtask.task_id, user_id: subtask.user_id}),{
                    loading: <Trans i18nKey={"subtasks:updating"} defaults={"Updating subtask..."}/>,
                    success: <Trans i18nKey={"subtasks:updated"} defaults={"¡Subtask updated successfully!"} />,
                    error: <Trans i18nKey={"subtasks:errorUpdating"} defaults={"There was an error updating the subtask."} />,
                });
                onSuccess();
            } catch (error) {
                console.error("Error updating subtask..", error)
            }
        })
    }

    return(
        <Form  {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                        <FormControl>
                            <Input value={field.value} onChange={field.onChange}/>
                        </FormControl>
                    </FormItem>
                    )}
                />
                <FormField 
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Input value={field.value ?? ''} onChange={field.onChange}/>
                            </FormControl>
                        </FormItem>
                    )}
                />
                
                <FormField 
                    control={form.control}
                    name="completed"
                    render={({ field }) => (
                        <FormItem>
                            <div className="flex items-center space-x-2">
                                <FormControl>
                                    <Checkbox 
                                        checked={field.value} 
                                        onCheckedChange={field.onChange} />
                                </FormControl>
                            </div>
                        </FormItem>
                    )}
                />

                <Button type="submit" disabled={isPending} >
                        <Trans i18nKey={"subtasks:updateSubtask"} defaults={"Update"} />
                </Button>
            </form>
        </Form>
    )
}