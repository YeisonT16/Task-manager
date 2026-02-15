import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel} from "@kit/ui/form";
import { Input } from "@kit/ui/input";
import { Button } from "@kit/ui/button";
import { toast } from "@kit/ui/sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kit/ui/select";
import { UpdateTaskActionSchema, type UpdateTaskActionData } from "../../_lib/schemas/update-task";
import { Task } from "../../_lib/types/task.types";
import { updateTaskAction } from "../../_lib/server/actions.task";
import { Trans } from "@kit/ui/trans";

interface EditTaskFormProps {
    task: Task;
    onSuccess: () => void;
}

export function UpdateTaskForm({ task, onSuccess}: EditTaskFormProps ) {
    const [isPending, startTransition] = useTransition();

    const form = useForm<UpdateTaskActionData>({
        resolver: zodResolver(UpdateTaskActionSchema),
        defaultValues: {
            id: task.id,
            account_id: task.account_id,
            user_id: task.user_id,
            title: task.title,
            description: task.description,
            priority: task.priority,
            due_date: task.due_date,
            status: task.status,
            project_id: task.project_id ?? null
        }
    })

    const onSubmit = (data: UpdateTaskActionData) => {
        startTransition(async() => {
            const payload = {
                ...data,
                project_id: data.project_id ?? null,
            };
            try {
                    toast.promise(updateTaskAction({...payload, account_id: task.account_id, user_id: task.user_id}), {
                    loading: <Trans i18nKey="tasks:updating" defaults="Updating task..."/>,
                    success: <Trans i18nKey="tasks:updated" defaults="Task updated successfully!"/>,
                    error: <Trans i18nKey="tasks:error" defaults="There was an error updating the task."/>,
                });
                onSuccess();
                
            } catch (error) {
                console.error('Error updating task:', error);
                
            }
        });
    };


    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Campo de titulo */}
                <FormField 
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>
                                <Trans i18nKey={"tasks:title"} defaults={"Title"}/>
                            </FormLabel>
                            <FormControl>
                                <Input value={field.value} onChange={field.onChange} />
                            </FormControl>
                        </FormItem>
                    )}
                
                />
                {/* Campo de descripcion */}
                <FormField 
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>
                                <Trans i18nKey={"tasks:description"} defaults={"Description"}/>
                            </FormLabel>
                            <FormControl>
                                <Input value={field.value ?? ''} onChange={field.onChange} />
                            </FormControl>
                        </FormItem>
                    )}
                />

                {/* Campo de prioridad */}
                <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>
                                <Trans i18nKey={"tasks:priority"} defaults={"Priority"}/>
                            </FormLabel>
                            <FormControl>
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={<Trans i18nKey={"tasks:select_priority"} defaults={"Select priority"} />} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">
                                            <Trans i18nKey={"tasks:priority_low"} defaults={"Low"} />
                                        </SelectItem>
                                        <SelectItem value="medium">
                                            <Trans i18nKey={"tasks:priority_medium"} defaults={"Medium"} />
                                        </SelectItem>
                                        <SelectItem value="high">
                                            <Trans i18nKey={"tasks:priority_high"} defaults={"High"} />
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </FormControl>
                        </FormItem>
                    )}
                />

                {/* Campo de fecha de vencimiento */}
                <FormField
                    control={form.control}
                    name="due_date"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>
                                <Trans i18nKey={"tasks:dueDate"} defaults={"Due Date"} />
                            </FormLabel>
                            <FormControl>
                                <Input  
                                    type="date"
                                    value={field.value ?? ''} 
                                    onChange={field.onChange} />
                            </FormControl>
                        </FormItem>
                    )}
                />

                {/* Campo de completado */}
                <FormField 
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                        <FormItem>
                            <div className="flex items-center space-x-2">
                            <FormLabel>
                                <Trans i18nKey={"tasks:statusTask"} defaults={"Task Status"}/>
                            </FormLabel>
                            <FormControl>
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={<Trans i18nKey={"tasks:select_status"} defaults={"Select status"}/>}/>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="to_do">
                                            <Trans i18nKey={"tasks:status_to_do"} defaults={"To Do"} />
                                        </SelectItem>
                                        <SelectItem value="in_progress">
                                            <Trans i18nKey={"tasks:status_in_progress"} defaults={"In Progress"} />
                                        </SelectItem>
                                        <SelectItem value="completed">
                                            <Trans i18nKey={"tasks:status_completed"} defaults={"Completed"} />
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </FormControl>
                            </div>
                        </FormItem>
                    )}
                />

                <Button type="submit" disabled={isPending} >
                    <Trans i18nKey={"tasks:save"} defaults={"Save"} />
                </Button>
            </form>
        </Form>
    );
}