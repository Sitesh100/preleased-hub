// src/components/dashboard/LeadProgress.tsx — where an enquiry is in the PreleaseHub pipeline.
import { Check } from 'lucide-react';

const STEPS = ['Received', 'Agent Assigned', 'Site Visit', 'Negotiation', 'Closed'];

// Admin pipeline statuses → step index above.
function stepOf(status: string): number {
  if (status === 'Won') return 4;
  if (['Negotiation', 'LOI / Agreement'].includes(status)) return 3;
  if (['Plans Shared', 'Owner Approval Pending', 'Owner Coordination', 'Visit Scheduled', 'Visit Completed'].includes(status)) return 2;
  if (status === 'New / Unassigned') return 0;
  return 1;
}

export default function LeadProgress({ status }: { status: string }) {
  if (status === 'Lost' || status === 'On Hold') {
    return (
      <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
        This enquiry is {status === 'Lost' ? 'closed' : 'on hold'}. Your relationship manager will reach out if anything changes.
      </p>
    );
  }
  const current = stepOf(status);
  return (
    <ol className="flex items-start">
      {STEPS.map((label, i) => {
        const done = i < current || (i === current && i === STEPS.length - 1);
        const active = i === current && !done;
        return (
          <li key={label} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && (
              <span className={`absolute right-1/2 top-3 h-0.5 w-full -translate-y-1/2 ${i <= current ? 'bg-[#1a6db5]' : 'bg-slate-200'}`} />
            )}
            <span
              className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                done ? 'bg-[#1a6db5] text-white' : active ? 'bg-white text-[#1a6db5] ring-2 ring-[#1a6db5]' : 'bg-slate-100 text-slate-400'
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={`mt-1.5 text-[10px] font-medium leading-tight sm:text-[11px] ${i <= current ? 'text-slate-800' : 'text-slate-400'}`}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
