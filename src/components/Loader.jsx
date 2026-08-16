import { Loader2 } from "lucide-react";

export default function Loader({ full = false, label }) {
    return (
        <div className={`flex w-full items-center justify-center ${full ? "min-h-[70svh]" : "py-20"}`}>
            <div className="flex flex-col items-center gap-3">
                <span className="relative flex h-14 w-14 items-center justify-center">
                    <span className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-flame-500/40" />
                    <Loader2 size={26} className="animate-spin text-flame-500" />
                </span>
                {label && <span className="text-sm font-semibold text-ink-500">{label}</span>}
            </div>
        </div>
    );
}
