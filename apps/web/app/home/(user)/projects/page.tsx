import { withI18n } from "~/lib/i18n/with-i18n"
//este componente va en _components dentro de user y se importa aqui
async function ProjectsAccountPage() {

    return (
        <>
            <div className="space-y-4">
                <h1 className="text-2xl font-semibold">
                    Projects
                </h1>
                <p className="text-sm text-muted-foreground">
                    Aqui ira la lista de proyectos de la cuenta
                </p>
            </div>
        </>
    )    
}
export default withI18n(ProjectsAccountPage);