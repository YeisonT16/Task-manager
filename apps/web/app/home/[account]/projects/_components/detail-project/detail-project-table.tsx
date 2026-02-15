import { Card, CardDescription, CardHeader, CardTitle } from "@kit/ui/card"
import type { ProjectFormDataBase } from "../../_lib/types/project.types"
import { If } from "@kit/ui/if"
import { Trans } from "@kit/ui/trans"
import { CalendarDays } from "lucide-react"
import { TaskForProject } from "../../_lib/types/project.types"
import { Separator } from "@kit/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@kit/ui/table"
import { formatDate, STATUS_COLORS } from "~/home/[account]/tasks/_lib/utils/task.utils"
import { Spinner } from "@kit/ui/spinner"
import { Badge } from "@kit/ui/badge"

type DetailProjectTableProps = {
    project: ProjectFormDataBase;
    tasks?: TaskForProject[];
    loading?: boolean;
}

export function DetailProjectTable({ project, tasks, loading }: DetailProjectTableProps) {

    return (
    <div>
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-lg font-semibold">
                    {project.name}
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground">
                    <span className="font-medium">
                        <If condition={project.description}>
                        {(description) => (
                            <span className="text-sm text-muted-foreground">
                                {description}
                            </span>
                        )}
                    </If>
                    </span>
                    <span className="ml-4">
                        <CalendarDays /><Trans i18nKey="projects:created_at" defaults={"Created at"}/> {project.created_at}
                    </span>
                    {project.updated_at && (
                        <span className="ml-4">
                        <CalendarDays className="ml-4"/><Trans i18nKey="projects:updated_at" defaults={"Updated at"}/> {project.updated_at}
                    </span>
                    )}
                </CardDescription>
            </CardHeader>
        </Card>

        <Separator className="my-6" />

        <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>
                                <Trans i18nKey={"tasks:title"} defaults={"Task Title"}/>
                            </TableHead>
                            <TableHead>
                                <Trans i18nKey={"tasks:description"} defaults={"Task Description"}/>
                            </TableHead>
                            <TableHead>
                                <Trans i18nKey={"tasks:dueDate"} defaults={"Due Date"}/>
                            </TableHead>
                             <TableHead>
                                <Trans i18nKey={"tasks:taskStatus"} defaults={"Task Status"}/>
                            </TableHead>
                            <TableHead>
                                <Trans i18nKey={"tasks:createdAt"} defaults={"Created At"}/>
                            </TableHead>
                            <TableHead>
                                <Trans i18nKey={"tasks:updatedAt"} defaults={"Updated At"}/>
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        <If condition={loading}>
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8">
                                    <Spinner />                                    
                                </TableCell>
                            </TableRow>
                        </If>
                        <If condition={tasks && tasks.length > 0}>
                            {tasks?.map((task) => (
                                <TableRow
                                    key={task.id}
                                >
                                    <TableCell>
                                        <div className="font-medium">
                                            {task.title}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm text-muted-foreground">
                                            {task.description ?? "-"}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm text-muted-foreground">
                                            {task.due_date ? formatDate(task.due_date) : "-"}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={STATUS_COLORS[task.status]}>
                                            {task.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm text-muted-foreground">
                                            {formatDate(task.created_at)}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm text-muted-foreground">
                                            {formatDate(task.updated_at)}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </If>
                        <If condition={!loading && (!tasks || tasks.length === 0)}>
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-6">
                                    <Trans i18nKey={"projects:noTasks"} defaults={"No tasks found for this project."}/>
                                </TableCell>
                            </TableRow>
                        </If>
                    </TableBody>          
        </Table>
    </div>
    )
}