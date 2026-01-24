import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

interface UsageMeterProps {
    label: string;
    used: number;
    limit: number;
    className?: string;
}

export function UsageMeter({ label, used, limit, className }: UsageMeterProps) {
    // If limit is -1, it means unlimited
    const isUnlimited = limit === -1;
    const percentage = isUnlimited ? 0 : Math.min((used / limit) * 100, 100);

    // Determine color based on usage
    let colorClass = "bg-primary";
    if (!isUnlimited) {
        if (percentage >= 90) colorClass = "bg-red-500";
        else if (percentage >= 75) colorClass = "bg-amber-500";
        else colorClass = "bg-green-500";
    }

    return (
        <div className={cn("space-y-2", className)}>
            <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
                <span className="text-slate-500 dark:text-slate-400">
                    {used} / {isUnlimited ? "∞" : limit}
                </span>
            </div>

            {!isUnlimited && (
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                        className={cn("h-full transition-all duration-500", colorClass)}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            )}

            {isUnlimited && (
                <div className="flex items-center gap-2">
                    <Badge variant="success" className="text-[10px] px-2 py-0">UNLIMITED</Badge>
                </div>
            )}
        </div>
    );
}
