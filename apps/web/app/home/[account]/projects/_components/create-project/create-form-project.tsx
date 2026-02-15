import { useForm } from "react-hook-form";
import { CreateProjectFormSchema, type CreateProjectFormData } from "../../_lib/schemas/create-project";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { toast } from "@kit/ui/sonner";
import { CreateProjectAction } from "../../_lib/server/actions.projects";
import { Trans } from "@kit/ui/trans";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@kit/ui/form";
import { Input } from "@kit/ui/input";
import { Button } from "@kit/ui/button";

type FormProjectProps = {
    onSuccess: () => void;
    account_id: string;
    user_id: string;
}

export function CreateFormProject ({onSuccess, account_id, user_id }:FormProjectProps ) {

    const [isPending, startTransition] = useTransition();

    const form = useForm<CreateProjectFormData>({
        resolver: zodResolver(CreateProjectFormSchema), defaultValues: {
            name: '',
            description: null,
        }
    })

    const onSubmit = (data: CreateProjectFormData) => {
        startTransition(async() => {
            try {
                toast.promise(CreateProjectAction({...data, account_id: account_id, user_id: user_id}), {
                    loading:<Trans i18nKey={"projects:creating"} defaults={"Creating project..."}/>,
                    success: <Trans i18nKey={"projects:success"} defaults={"Project created successfully!"}/>,
                    error: <Trans i18nKey={"projects:error"} defaults={"There was an error creating the project."}/>,
                });
                onSuccess()
                } catch (error) {
                console.error('Error creating project:', error);                
                }
            });
    }
    return (
        <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Campo de nombre */}
            <FormField 
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>
                            <Trans i18nKey={"projects:name"} defaults={"Name"} />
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
                        <FormLabel>
                            <Trans i18nKey={"projects:description"} defaults={"Description"} />
                        </FormLabel>
                        <FormControl>
                            <Input {...field} value={field.value ?? ''} />
                        </FormControl>
                     </FormItem>
                )}
            />

            <Button type="submit" disabled={isPending}>
                <Trans i18nKey={"projects:create"} defaults={"Create Project"} />
            </Button>
        </form>
        </Form>
    )
}