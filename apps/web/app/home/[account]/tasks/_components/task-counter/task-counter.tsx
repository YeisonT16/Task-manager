import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@kit/ui/card";
import { Trans } from "@kit/ui/trans";
import { Badge } from "@kit/ui/badge";
import { Separator } from "@kit/ui/separator";


type TaskCountsProps = {
    total: number;
    to_do: number;
    in_progress: number;
    completed: number;
    
}

export function TaskCounter({ counts, loading }: { counts: TaskCountsProps, loading: boolean }) {

    return(
        <Card className="w-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0">
                <div>
                    <CardTitle className="text-lg font-semibold">
                        <Trans i18nKey={"task:counterTitle"} defaults={"Tasks Count"}/>
                    </CardTitle>
                    <CardDescription>
                        <Trans i18nKey={"task:counterDescription"} defaults={"Current status of your tasks in real time"} />
                    </CardDescription>

                </div>
                <Badge>
                    {loading ? <Trans i18nKey={"task:uploading"} defaults={"uploading.."}/> : <Trans i18nKey={"task:currentStatus"} defaults={"Current status"}/>}
                </Badge>
            </CardHeader>
            <CardContent>
                <Separator className="mb-4"/>
                <div className="grid grid-cols-4 gap-4 text-center">
                    <Stat label="Total" value={counts.total}/>
                    <Stat label="To Do" value={counts.to_do}/>
                    <Stat label="In Progress" value={counts.in_progress}/>
                    <Stat label="Complete" value={counts.completed}/>
                </div>
            </CardContent>
            <CardFooter>
                <Trans i18nKey={"task:lastUpdate"} defaults={"Last update"}/>
            </CardFooter>
        </Card>   
    )
}

function Stat({ label, value }: {label: string; value: number}) {
    return (
        <div className="rounded-md border p-4">
            <p className="text-sm text-muted-foreground">
                {label}
            </p>
            <p className="text-2xl font-bold">
                {value}
            </p>
        </div>
    )
}