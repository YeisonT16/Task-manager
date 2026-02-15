import { Form, FormControl, FormField, FormItem, FormLabel } from "@kit/ui/form";
import { Project } from "../../_lib/types/project.types"
import { useForm } from "react-hook-form";
import { type UpdateProjectActionData,  UpdateProjectSchema } from "../../_lib/schemas/update-project";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { toast } from "@kit/ui/sonner";
import { UpdateProjectAction } from "../../_lib/server/actions.projects";
import { Trans } from "@kit/ui/trans";
import { Input } from "@kit/ui/input";
import { Button } from "@kit/ui/button";

type UpdateFormProjectProps = {
    project: Project;
    onSuccess: () => void;
    onCancel: () => void;
}  

export function UpdateFormProject({ project, onSuccess, onCancel }: UpdateFormProjectProps){

    const [isPending, startTransition] = useTransition();

    const form = useForm<UpdateProjectActionData>({
        resolver: zodResolver(UpdateProjectSchema),
         defaultValues: {
            id: project.id,
            account_id: project.account_id,
            user_id: project.user_id,
            name: project.name,
            description: project.description,
            updated_at: project.updated_at
        }
    })

    const onSubmit = (data: UpdateProjectActionData) => {
        startTransition(async() => {
            try {
                toast.promise(UpdateProjectAction({...data, account_id: project.account_id, user_id: project.user_id}),{
                    loading: <Trans i18nKey="projects:updating" defaults="Updating project..."/>,
                    success: <Trans i18nKey="projects:updated" defaults="Project updated successfully!"/>,
                    error: <Trans i18nKey="projects:error" defaults="There was an error updating the project."/>,
                })
                onSuccess();
            } catch (error) {
                console.error('Error updating project:', error);                
            }
        })
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit, (errs) => console.log(errs))} className="space-y-4">
                {/* Campo de nombre */}
                <FormField 
                    name="name"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>
                                <Trans i18nKey="projects:name" defaults="Name"/>
                            </FormLabel>
                            <FormControl>
                                <Input {...field} onChange={field.onChange} className="w-full p-2 border rounded" />
                            </FormControl>
                        </FormItem>
                    )}
                />

                {/* Campo de descripcion */}
                <FormField 
                    name="description"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>
                                <Trans i18nKey="projects:description" defaults="Description"/>
                            </FormLabel>
                            <FormControl>
                                <Input value={field.value ?? ''} onChange={field.onChange} className="w-full p-2 border rounded" />
                            </FormControl>
                        </FormItem>
                    )}
                />
                <div className="flex gap-2">
                    <Button type="submit" disabled={isPending}>
                    <Trans i18nKey={"projects:update"} defaults={"Update Project"}/>
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={isPending}
                >
                    <Trans i18nKey="common:cancel" defaults="Cancel" />
                </Button>
                </div>
            </form>
        </Form>
    )
    ;
}