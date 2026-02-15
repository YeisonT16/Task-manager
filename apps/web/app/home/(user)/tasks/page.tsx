import { withI18n } from "~/lib/i18n/with-i18n"

async function TasksUserPage() {

    return (
        <>
            <div className="space-y-4">
                <h1 className="text-2xl font-semibold">
                    Tasks
                </h1>
                <p className="text-sm text-muted-foreground">
                    Aqui ira la lista de tareas
                </p>
            </div>
        </>
    )    
}
export default withI18n(TasksUserPage);