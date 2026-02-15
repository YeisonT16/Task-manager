'use client';

import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { motion } from "framer-motion";
import type { Columns, OnDragEnd } from "../../_lib/types/drag-drop.types";
import { STATUS_BORDER_COLORS } from "../../_lib/constants/task.constants";

type TaskDndUiProps = {
  columns: Columns;
  onDragEnd: OnDragEnd;
};

export function TaskDragDrop({ columns, onDragEnd }: TaskDndUiProps) {
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {columns.map((column) => (
          <Droppable key={column.id} droppableId={column.id}>
            {(provided, snapshot) => ( 
                <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={[
                "rounded-xl border bg-secondary/40 p-4",
                "min-h-[420px] flex flex-col",
                snapshot.isDraggingOver ? "ring-2 ring-primary/40 bg-secondary/60" : "",
                ].join(" ")}
                >
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold">{column.title}</h2>
                    <span className="text-xs text-muted-foreground">{column.tasks.length}</span>
                </div>

                <div className="flex-1 space-y-2 overflow-auto pr-1">
                    {column.tasks.map((task, index) => (
                    <Draggable
                        key={task.id.toString()}
                        draggableId={task.id.toString()}
                        index={index}
                    >
                        {(provided, snapshot) => (
                        
                        <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={provided.draggableProps.style} 
                            className="mb-2"
                        >
                            <motion.div
                            layout
                            transition={{ type: "spring", stiffness: 500, damping: 35 }}
                            className={[
                                "rounded-xl border border-l-4",                 // 👈 base del borde
                                "bg-muted/60 px-4 py-3 min-h-[72px]",
                                "shadow-sm hover:shadow-md transition-shadow",
                                "flex items-center",
                                STATUS_BORDER_COLORS[task.status],
                            snapshot.isDragging ? "shadow-md ring-2 ring-primary/30" : "",
                            ].join(" ")}
                        >
                            <div className="font-medium leading-tight">{task.title}</div>
                        </motion.div>
                        </div>
                    )}
                    </Draggable>
                ))}

                {provided.placeholder}
                </div>
            </div>
            )}
        </Droppable>
        ))}
    </div>
    </DragDropContext>
    );
}
