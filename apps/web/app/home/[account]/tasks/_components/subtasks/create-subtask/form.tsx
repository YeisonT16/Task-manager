'use client'

import { Form, FormControl, FormField, FormItem, FormLabel } from "@kit/ui/form";
import { useForm } from "react-hook-form";
import  {CreateSubtaskFormSchema, type CreateSubtaskFormData } from "../../../_lib/schemas/create-subtask";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { toast } from "@kit/ui/sonner";
import { createSubtaskAction } from "../../../_lib/server/actions.subtask";
import { Trans } from "@kit/ui/trans";
import { Button } from "@kit/ui/button";
import { Input } from "@kit/ui/input";

 interface CreateSubtaskFormProps {
    onSuccess: () => void;
    task_id: string;
    user_id: string;
   }

export function CreateSubtaskForm({ onSuccess, task_id, user_id }:CreateSubtaskFormProps){

    const [isPending, startTransition] = useTransition();

    const form = useForm<CreateSubtaskFormData>({
        resolver: zodResolver(CreateSubtaskFormSchema),
            defaultValues: {
                title: '',
                description: null
            }
        
    })

    const onSubmit = (data: CreateSubtaskFormData) => {
         console.log('SUBMIT DATA', data);
        startTransition(async() => {
            try {
                toast.promise(createSubtaskAction({...data, task_id: task_id, user_id: user_id, completed: false}), {
                loading: <Trans i18nKey={"subtasks:created"} defaults={"Creating subtask..."}/>,
                success: <Trans i18nKey={"subtasks:success"} defaults={"Subtask created successfully"}/>,
                error: <Trans i18nKey={"subtasks:error"} defaults={"There was an error creating the subtask"}/>
            })
            onSuccess();
            } catch (error) {
                console.error('Error creating subtask', error)
            }

        })
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <FormField 
                    name="title"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>
                                <Trans i18nKey={"subtasks:title"} defaults={"Title"}/>
                            </FormLabel>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                        </FormItem>
                    )}

                />

                <FormField 
                    name="description"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>
                                <Trans i18nKey={"subtasks:description"} defaults={"Description"}/>
                            </FormLabel>
                        <FormControl>
                            <Input {...field} value={field.value ?? ''}/>
                        </FormControl>      
                        </FormItem>
                    )}
                />


                <Button type="submit" disabled={isPending}>
                    <Trans i18nKey={"subtasks:buttonCreate"} defaults={"Add subtask"}/>
                </Button>
            </form>
        </Form>
    )
}