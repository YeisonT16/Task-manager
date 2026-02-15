import { If } from "@kit/ui/if";
import { Spinner } from "@kit/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@kit/ui/table";
import { Trans } from "@kit/ui/trans";
import { Subtask } from "../../../_lib/types/subtask.types";
import { Checkbox } from "@kit/ui/checkbox";
import { Button } from "@kit/ui/button";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { UpdateSubtask } from "../update-subtask/intex";




interface SubtaskProps {
    loading: boolean;
    data: Subtask[];
    subtaskEdit: Subtask | null;
    onToggleComplete:(subTaskId: string, completed: boolean) => void;
    onEdit?:(subTaskId: string) => void;
    onDelete?: (subTaskId: string) => void;
}

export function SubtaksTable({loading, data, subtaskEdit, onToggleComplete, onEdit, onDelete }:SubtaskProps) {

    const [edit, setEdit] = useState(false)

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>
                        <Trans i18nKey={"subtasks:title"} defaults={"Title"}/>
                    </TableHead>
                    <TableHead>
                        <Trans i18nKey={"subtasks:description"} defaults={"Description"}/>
                    </TableHead>
                    <TableHead>
                        <Trans i18nKey={"subtasks:actions"} defaults={"Actions"}/>
                    </TableHead>
                    <TableHead>
                        <Trans i18nKey={"subtasks:completed"} defaults={"Completed"}/>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                <If condition={loading}>
                        <TableRow>
                            <TableCell colSpan={4} className="text-center py-6">
                                <Spinner />
                            </TableCell>
                        </TableRow>
                    </If>
                    <If condition={!loading && data?.length > 0 }>
                        {data.map((subtask) => (
                            <TableRow
                                key={subtask.id}
                                className={subtask.completed ? 'opacity-60' : ''}
                            >
                                {/* Subtask table */}
                                <If condition={!edit}>                                
                                
                                <TableCell>
                                    <div className="text-sm text-muted-foreground">
                                        {subtask.title}
                                    </div>
                                </TableCell>

                                <TableCell>
                                <div className="text-sm text-muted-foreground">
                                    {subtask.description ?? 'whith out description'}
                                </div>
                                </TableCell>

                                <TableCell>
                                    <div className="flex items-center space-x-1">
                                        <If condition={onEdit}>
                                            <Button
                                                variant={"ghost"}
                                                size={"sm"}
                                                onClick={() => {onEdit?.(subtask.id); setEdit(true)}}
                                            >
                                                <Pencil className="h-3 w-3"/>
                                            </Button>
                                        </If>
                                        <If condition={onDelete}>
                                            <Button>

                                            </Button>
                                        </If>                                        
                                    </div>
                                </TableCell>

                                <TableCell >
                                    <Checkbox 
                                        checked={subtask.completed}
                                        onCheckedChange={(checked: boolean) => onToggleComplete?.(subtask.id, checked)}
                                    />
                                </TableCell>
                            </If>
                            {/*Edit subtask form*/}
                            <If condition={edit}>
                                <TableCell colSpan={4}>

                                    <UpdateSubtask
                                    subtask={subtaskEdit}
                                    onSuccess={() => setEdit(false)}
                                    />
                                
                                </TableCell>
                            </If>
                            </TableRow>
                        ))}
                    </If>
                    <If condition={!loading && data?.length === 0 }>
                       <TableRow>
                            <TableCell colSpan={4} className="text-center">
                                <Trans i18nKey={"subtasks:EmptySubtasks"} defaults={"Empty subtasks"}/>
                            </TableCell>
                       </TableRow>
                    </If>
                </TableBody>
        </Table>
    )
}