import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileWarning,
  PlayCircle,
  ShieldAlert,
  Truck,
  XCircle
} from "lucide-react";
import { useLanguage } from "../hooks/useLanguage";
function StatusText({ status }) {
  const { tStatus } = useLanguage();
  const normalized = status.toLowerCase();
  const label = tStatus(status);
  switch (normalized) {
    case "healthy":
    case "optimal":
    case "delivered":
    case "confirmed":
    case "harvested":
    case "approved":
    case "answered":
    case "completed":
    case "active":
    case "accepted":
      return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{label}</span>
        </span>;
    case "in_progress":
    case "scheduled":
    case "dispatched":
      return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700">
          {normalized === "dispatched" ? <Truck className="h-3.5 w-3.5 shrink-0" /> : <PlayCircle className="h-3.5 w-3.5 shrink-0" />}
          <span>{label}</span>
        </span>;
    case "attention":
    case "moderate":
    case "pending":
    case "medium":
    case "open":
    case "flagged":
    case "reschedule_requested":
      return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>{label}</span>
        </span>;
    case "revision_requested":
      return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
          <FileWarning className="h-3.5 w-3.5 shrink-0" />
          <span>{label}</span>
        </span>;
    case "critical":
    case "depleted":
    case "high":
    case "rejected":
    case "removed":
    case "suspended":
      return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          <span>{label}</span>
        </span>;
    case "cancelled":
    case "closed":
    case "not_applied":
      return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <XCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{label}</span>
        </span>;
    default:
      return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>{label}</span>
        </span>;
  }
}
export {
  StatusText
};
