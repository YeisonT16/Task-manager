'use client'

import { Progress } from "@kit/ui/progress"
import { useEffect, useState } from "react";

type ProgressTasksProps = {
  completed: number;
  total: number;
  className?: string;
}

export function ProgressiveTasks({completed, total, className}: ProgressTasksProps){

  const [progress, setProgress] = useState(0);


  useEffect(() => {
    const porcent = total > 0 ? Math.round((completed / total) * 100) : 0;
    const timer = setTimeout(() => setProgress(porcent), 300);
    return () => clearTimeout(timer)
  }, [completed, total]);

  return (
    <Progress 
        value={progress}
        className={className}
    />
  )
}

