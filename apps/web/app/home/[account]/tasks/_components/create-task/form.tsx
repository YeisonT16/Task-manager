'use client';

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@kit/ui/form";
import { Input } from "@kit/ui/input";
import { Button } from "@kit/ui/button";
import { toast } from "@kit/ui/sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kit/ui/select";
import { createTaskAction } from "../../_lib/server/actions.task";
import { CreateTaskFormSchema, type CreateTaskFormData } from "../../_lib/schemas/create-task";
import { Trans } from "@kit/ui/trans";
import { CreateTaskActionResult } from "../../_lib/types/actions.types";
import { ProjectsForTaskCreate } from "../../_lib/types/task.types";
import { useRouter } from "next/navigation";


interface CreateTaskFormProps {
    onSuccess: () => void;
    account_id: string ;
    user_id: string;
    projects: ProjectsForTaskCreate[];
}


export function CreateTaskForm({ onSuccess, account_id, user_id, projects }: CreateTaskFormProps) {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();

    const form = useForm<CreateTaskFormData>({
        resolver: zodResolver(CreateTaskFormSchema),
        defaultValues: {
            title: '',
            description: null,
            priority: 'medium',
            due_date: null,
            status: 'to_do',
            project_id: null
        }
    });

    function hasUnwrap<T>(x: unknown): x is { unwrap: () => Promise<T> } {
        return typeof x === 'object' && x !== null && 'unwrap' in x && typeof (x as {unwrap: unknown}).unwrap === 'function';
    }

    const onSubmit = (data: CreateTaskFormData) => {
        startTransition(async() => {
            try {
                const call = createTaskAction({...data, account_id: account_id, user_id: user_id});

                const promise: Promise<CreateTaskActionResult> = hasUnwrap<CreateTaskActionResult>(call) ? call.unwrap() : call;
                    await toast.promise(promise, {
                    loading: <Trans i18nKey={"tasks:created"} defaults={"Creating task..."}/>,
                    success: <Trans i18nKey={"tasks:success"} defaults={"Task created successfully!"}/>,
                    error: <Trans i18nKey={"tasks:error"} defaults={"There was an error creating the task."}/>,
                });

                router.refresh();
                onSuccess();
                                

            } catch (error) {
                console.error('Error creating task:', error);

            }
        });
    };

    return (
        <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit, (errs) => console.log(errs))} className="space-y-4">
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
                            <Input {...field} />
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
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                            <Input {...field} value={field.value ?? ''}/>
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
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select priority" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="low">
                                    <Trans i18nKey={"tasks:priorityLow"} defaults={"Low"}/>
                                </SelectItem>
                                <SelectItem value="medium">
                                    <Trans i18nKey={"tasks:priorityMedium"} defaults={"Medium"}/>
                                </SelectItem>
                                <SelectItem value="high">
                                    <Trans i18nKey={"tasks:priorityHigh"} defaults={"High"}/>
                                </SelectItem>
                            </SelectContent>
                        </Select>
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
                            <Trans i18nKey={"tasks:dueDate"} defaults={"Due Date"}/>
                        </FormLabel>
                        <FormControl>
                            <Input  type="date" {...field} value={field.value ?? ''}/>
                        </FormControl>
                    </FormItem>
                )}
            />
            {/* Campo de estado inicial*/}
            <FormField 
                control={form.control}
                name="status"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>
                            <Trans i18nKey={"tasks:statusTask"} defaults={"Status Task"}/>
                        </FormLabel>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="to_do">
                                    <Trans i18nKey={"tasks:statusToDo"} defaults={"ToDo"}/>
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </FormItem>
                )}
            />

           <FormField
                control={form.control}
                name="project_id"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>
                            <Trans i18nKey={"projects:projectTitle"} defaults={"Project"} />
                        </FormLabel>

                            <Select
                                onValueChange={((v) => field.onChange(v ? v : null))}
                                value={field.value ?? undefined}
                                disabled={!projects || projects.length === 0}
                            >
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Project" />
                                </SelectTrigger>
                                </FormControl>

                                <SelectContent>
                                {projects?.map((project) => (
                                    <SelectItem key={project.id} value={project.id}>
                                    {project.name}
                                    </SelectItem>
                                ))}
                                </SelectContent>
                            </Select>

                {/*mensaje si no hay proyectos */}
                {!projects || projects.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        <Trans i18nKey={"projects:notFound"} defaults={"No projects found"}/>
                    </p>
                ) : null}
                </FormItem>
                )}
            />

            <Button type="submit" disabled={isPending}>
               Agregar tarea
            </Button>
        </form>
        </Form>
    )
}