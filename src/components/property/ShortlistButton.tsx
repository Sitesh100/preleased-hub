'use client';

// Save / remove a property from the visitor's shortlist (guide §12.5 "My Shortlist"). Logged-in visitors only.
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useGetShortlistQuery, useRemoveShortlistMutation, useSaveShortlistMutation } from '@/src/redux/features/shortlist/shortlistApi';

export default function ShortlistButton({ propertyId, enabled }: { propertyId: string; enabled: boolean }) {
  const { data } = useGetShortlistQuery(undefined, { skip: !enabled });
  const [save, saving] = useSaveShortlistMutation();
  const [remove, removing] = useRemoveShortlistMutation();
  if (!enabled) return null;
  const saved = (data?.data ?? []).some((p) => p.id === propertyId);
  const busy = saving.isLoading || removing.isLoading;
  return (
    <button
      type="button"
      disabled={busy}
      aria-pressed={saved}
      onClick={() => (saved ? remove(propertyId) : save({ property: propertyId }))}
      className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition hover:border-slate-500 disabled:opacity-60"
    >
      {saved ? <BookmarkCheck size={16} className="text-blue-700" /> : <Bookmark size={16} />}
      {saved ? 'Saved to your shortlist' : 'Save to shortlist'}
    </button>
  );
}
