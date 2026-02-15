import { DropResult } from "@hello-pangea/dnd";
import { Task, TaskFormDataBase } from "./task.types";




export type TaskDnd = Pick<Task, 'id' | 'title' > & {
    status: string;
}

export type TaskDndFromDb = Pick<TaskFormDataBase, 'id' | 'title' > & {
    status: string;
}

export type Column = {
    id: string;
    title: string;
    tasks: TaskDnd[];
}

export type Columns = Column[];

export type OnDragEnd = (result: DropResult) => void;

