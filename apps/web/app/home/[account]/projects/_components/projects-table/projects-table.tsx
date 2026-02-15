import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@kit/ui/table";
import { Project } from "../../_lib/types/project.types";
import { Trans } from "@kit/ui/trans";
import { If } from "@kit/ui/if";
import { Spinner } from "@kit/ui/spinner";
import { Button } from "@kit/ui/button";
import { Eye, Pencil, Trash } from "lucide-react";
import { useState } from "react";
import { UpdateFormProjectClient } from "../update-project/update-form-project.client";
import { formatDate } from "~/home/[account]/tasks/_lib/utils/task.utils";


interface ProjectsTableProps {
    data: Project[];
    projectEdit: Project | null;
    loading: boolean;
    onEdit?: (projectId: string) => void;
    onDelete?: (projectId: string) => void;
    onDetail?: (projectId: string) => void;
}

export function ProjectsTable(
    {
        data,
        projectEdit,
        loading,
        onEdit,
        onDelete,
        onDetail,
    }: ProjectsTableProps) {

    const [editingId, setEditingId] = useState<string | null>(null);


    return (
    <div>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>
                        <Trans i18nKey={"projects:name"} defaults={"Project Name"}/>
                    </TableHead>
                    <TableHead>
                        <Trans i18nKey={"projects:description"} defaults={"Description"}/>
                    </TableHead>
                    <TableHead>
                        <Trans i18nKey={"projects:createdAt"} defaults={"Created At"}/>
                    </TableHead>
                    <TableHead>
                        <Trans i18nKey={"projects:updatedAt"} defaults={"Updated At"}/>
                    </TableHead>
                    <TableHead>
                        <Trans i18nKey={"projects:actions"} defaults={"Actions"}/>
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
                <If condition={!loading && data.length > 0}>
                        {data.map((project) => (
                            <TableRow key={project.id} className="hover:cursor-pointer" >
                                <If condition={editingId !== project.id}>
                                <TableCell>
                                    <div>
                                        {project.name}
                                    </div>
                                </TableCell>

                                <TableCell>
                                    <div>
                                        {project.description ? project.description : ''}
                                    </div>
                                </TableCell>

                                <TableCell>
                                    <div>
                                        {formatDate(project.created_at)}
                                    </div>
                                </TableCell>

                                <TableCell>
                                    {formatDate(project.updated_at ? project.updated_at : '-')}
                                </TableCell>

                                <TableCell>
                                    <div className="flex items-center space-x-2">
                                        <If condition={onEdit}>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    onEdit?.(project.id);
                                                    setEditingId(project.id);
                                                }}

                                            >
                                                <Pencil className="h-4 w-4"/>
                                            </Button>
                                        </If>

                                        <If condition={onDetail}>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => onDetail?.(project.id)}
                                            >
                                                <Eye className="h-4 w-4"/>
                                            </Button>
                                        </If>

                                        <If condition={onDelete}>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => onDelete?.(project.id)}
                                            >
                                                <Trash className="h-4 w-4"/>
                                            </Button>
                                        </If>
                                    </div>
                                </TableCell>
                                </If>
                                <If condition={editingId === project.id}>
                                    <TableCell colSpan={5}>
                                        <UpdateFormProjectClient 
                                            project={projectEdit}
                                            onSuccess={() => setEditingId(null)}
                                            onCancel={() => setEditingId(null)}
                                        />
                                    </TableCell>
                                </If>
                            </TableRow>
                        ))}
                </If>
                

            </TableBody>
        </Table>
    </div>
    )
}