'use client';

// "My Shortlist" (guide §12.5): saved properties with a private comparison note.
import { useState } from 'react';
import Link from 'next/link';
import { Bookmark } from 'lucide-react';
import { useGetShortlistQuery, useRemoveShortlistMutation, useSaveShortlistMutation, type ShortlistItem } from '@/src/redux/features/shortlist/shortlistApi';
import { formatCurrency } from '@/src/types/property';

const money = (v: unknown) => (typeof v === 'number' && v > 0 ? formatCurrency(v, '₹') : null);

function Item({ p }: { p: ShortlistItem }) {
  const [note, setNote] = useState(p.shortlist_note);
  const [save, saving] = useSaveShortlistMutation();
  const [remove] = useRemoveShortlistMutation();
  const price = p.price_on_request ? 'Price on request' : money(p.selling_price) ?? (money(p.expected_monthly_rent) ? `${money(p.expected_monthly_rent)}/month` : 'Not provided');
  return (
    <li className="rounded-2xl border border-slate-200 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href={`/property/${String(p.slug)}`} className="font-semibold text-slate-900 hover:text-blue-700">{String(p.property_name)}</Link>
          <p className="text-sm text-slate-500">
            {[p.property_type_label, p.city, p.key_range].filter(Boolean).join(' · ')} · <span className="font-medium text-slate-700">{price}</span>
          </p>
        </div>
        <button type="button" onClick={() => remove(p.id)} className="self-start text-xs font-semibold text-slate-500 hover:text-red-600">Remove</button>
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={500}
          aria-label={`Note for ${String(p.property_name)}`}
          placeholder="Your comparison note (private)"
          className="h-10 flex-1 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-[#28538d]"
        />
        <button
          type="button"
          disabled={saving.isLoading || note === p.shortlist_note}
          onClick={() => save({ property: p.id, note })}
          className="h-10 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white disabled:opacity-40"
        >
          Save
        </button>
      </div>
    </li>
  );
}

export default function ShortlistTab() {
  const { data, isLoading, isError } = useGetShortlistQuery();
  const items = data?.data ?? [];
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Bookmark className="h-5 w-5" /></div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">My Shortlist</h2>
          <p className="mt-1 text-sm text-slate-500">Properties you saved, with your own notes. Listings that are no longer live drop off.</p>
        </div>
      </div>
      {isLoading ? (
        <p className="mt-5 text-sm text-slate-400">Loading your shortlist...</p>
      ) : isError ? (
        <p className="mt-5 text-sm text-red-600">Unable to load your shortlist right now.</p>
      ) : items.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
          Nothing saved yet. Open a property and choose &ldquo;Save to shortlist&rdquo;.{' '}
          <Link href="/listings" className="font-semibold text-blue-700 hover:underline">Browse listings</Link>
        </p>
      ) : (
        <ul className="mt-5 space-y-3">{items.map((p) => <Item key={p.id} p={p} />)}</ul>
      )}
    </section>
  );
}
