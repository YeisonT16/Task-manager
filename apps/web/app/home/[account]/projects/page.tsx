
import { withI18n } from "~/lib/i18n/with-i18n"
import { loadTeamProjectsPage } from "./_lib/server/projects-page.loader";
import { PageBody } from "@kit/ui/page";
import { Trans } from "@kit/ui/trans";
import { Heading } from "@kit/ui/heading";
import { CreateProjectClient } from "./_components/create-project/create-project.client"; 
import { ProjectsPage } from "./_components/projects-list.server";
import { parsePageFromObject } from "~/lib/utils/page.utils";



async function AccountProjectsPage({
    params
}:{
    params: Promise<{account: string}>
}) {

    const p = await params;

    const {account, user, canViewAll } = await loadTeamProjectsPage(p.account)

    if (!user || !account || !account.id) {
        return <div>Unauthorized</div>;
    }

    const page = parsePageFromObject();

    return (
        <><div>
            <PageBody>
                <Heading>
                    <Trans i18nKey={'projects:projectsTitle'} defaults={'Projects'}/>
                </Heading>
            </PageBody>

            <CreateProjectClient 
                userId={user.id}
                accountId={account.id}
            />

            <ProjectsPage 
                account_id={account.id}
                user_id={user.id}
                canViewAllStatus={canViewAll}
                page={page}
            />
        </div>
            

        </>
    )    
}
export default withI18n(AccountProjectsPage);


// Crear la pagina de proyectos (projects/page.tsx)
