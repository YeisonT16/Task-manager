'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@kit/ui/card";
import type { DetailTaskFormData } from "../../_lib/schemas/detail-task";
import { PRIORITY_LABELS, PRIORITY_COLORS, formatDate } from '../../_lib/utils/task.utils';
import { CalendarDays, Clock } from "lucide-react";
import { Badge } from "@kit/ui/badge";
import { Trans } from "@kit/ui/trans";
import { Separator } from "@kit/ui/separator";
import { If } from "@kit/ui/if";
import { Project } from "~/home/[account]/projects/_lib/types/project.types";


export function ViewTask({ task, project }:{ task: DetailTaskFormData, project: Project }) {

    


    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    {task.title}
                </CardTitle>
                <Badge className={PRIORITY_COLORS[task.priority]}>
                    {PRIORITY_LABELS[task.priority]}
                </Badge>
                <CardDescription>
                    <span>
                        <CalendarDays /> <Trans i18nKey={"tasks:createdAt"} defaults={"Created At"}/> {formatDate(task.created_at)}
                    </span>
                    { task.updated_at && (
                        <span>
                        <Clock /> <Trans i18nKey={"tasks:updatedAt"} defaults={"Update At"}/> {formatDate(task.updated_at)}
                        </span>
                    )}
                    {task.due_date &&(
                        <span>
                        <CalendarDays /> <Trans i18nKey={"tasks:dueDate"} defaults={"Due Date"}/> {formatDate(task.due_date)}
                        </span>
                    )}                    
                </CardDescription>
            </CardHeader>

            <Separator />

            <CardContent>
                <section>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">
                        <Trans i18nKey={"tasks:description"} defaults={"description"}/>
                    </h3>
                    <If condition={task.description}>
                            {(description) => (
                            <p className="text-sm text-muted-foreground leading-6">
                                {description}
                            </p>
                            )}
                    </If>
                </section>
                <section>
                    <div>
                       <h3>
                            <Trans i18nKey={"projects:name"} defaults={"Project Name"}/>
                       </h3>
                            <p className="text-sm text-muted-foreground leading-6">
                                {project?.name ?? '-'}
                            </p>
                    </div>
                </section>

                 {/*<section className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Estado</p>
            <p>{task.completed ? "Completada" : "Pendiente"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">ID</p>
            <p className="font-mono text-xs break-all">{task.id}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Cuenta</p>
            <p className="font-mono text-xs break-all">{task.account_id}</p>
          </div>
        </section>*/}
            </CardContent>
        </Card>
    )
}