'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, Loader2, MessageCircle, X } from 'lucide-react';
import {
  type ICreateInquiryRequest,
  useCreateInquiryMutation,
  useMarkWhatsappInitiatedMutation,
} from '@/src/redux/features/property/propertyApi';
import AuthPopup from '@/src/components/auth/AuthPopup';
import { getDashboardSession } from '@/src/lib/dashboard-auth';
import { whatsappEnquiryLink } from '@/src/lib/whatsapp';
import type { Property } from '@/src/types/property';
import { track } from '@/src/lib/analytics';

// One click = one enquiry. Name / mobile come from the registered account (backend uses req.user).
function buildEnquiry(property: Property): ICreateInquiryRequest {
  const session = getDashboardSession();
  const lessee = session?.role === 'lessee' || property.listingType === 2;
  return {
    property: property.id,
    name: session?.name ?? '',
    mobile: (session?.email ?? '').replace(/\D/g, '').slice(-10),
    prospect_role: lessee ? 'Tenant / Lessee' : 'Buyer / Investor',
    interest: lessee ? 'Lease' : property.listingType === 3 ? 'Investment' : 'Purchase',
    budget: 'To be discussed',
    timeline: 'Exploring options',
    notes: '',
    consent: true,
  };
}

const isLoggedIn = () =>
  typeof window !== 'undefined' && window.localStorage.getItem('preleasehub:isLoggedIn') === 'true';

interface EnquiryModalProps {
  property: Property;
  onClose: () => void;
}

type State =
  | { kind: 'auth' | 'sending' }
  | { kind: 'done'; leadId?: string; already?: boolean }
  | { kind: 'error'; message: string };

export default function EnquiryModal({ property, onClose }: EnquiryModalProps) {
  const [state, setState] = useState<State>(() => ({ kind: isLoggedIn() ? 'sending' : 'auth' }));
  const [createInquiry] = useCreateInquiryMutation();
  const [markWhatsapp] = useMarkWhatsappInitiatedMutation();
  const sent = useRef(false);
  const code = property.propertyCode || property.id;

  async function submit() {
    if (sent.current) return;
    sent.current = true;
    setState({ kind: 'sending' });
    try {
      const res = await createInquiry(buildEnquiry(property)).unwrap();
      setState({ kind: 'done', leadId: (res.data as { id?: string })?.id });
      track('show_interest_submit', { property_code: code, property_type: property.propertyType, city: property.city });
    } catch (err) {
      const message = (err as { data?: { message?: string } })?.data?.message ?? '';
      if (/already exists/i.test(message)) setState({ kind: 'done', already: true });
      else {
        sent.current = false;
        setState({ kind: 'error', message: message || 'Unable to register your interest right now. Please try again.' });
      }
    }
  }

  useEffect(() => {
    if (state.kind === 'sending') submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state.kind === 'auth') {
    return <AuthPopup isOpen onClose={() => { if (!sent.current) onClose(); }} defaultTab="login" redirectToDashboard={false} onLoginSuccess={submit} reason="We need an account so a relationship manager can call you about this property: we use your name and mobile number, and do not share them with the owner without your agreement." />;
  }

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>

          {state.kind === 'sending' && (
            <div className="py-8">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#1a6db5]" />
              <p className="mt-3 text-sm text-gray-500">Registering your interest…</p>
            </div>
          )}

          {state.kind === 'error' && (
            <div className="space-y-4 py-2">
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">{state.message}</p>
              <button
                onClick={submit}
                className="w-full rounded-xl bg-[#0f3557] py-2.5 text-sm font-semibold text-white transition hover:bg-[#0d2e4a]"
              >
                Try again
              </button>
            </div>
          )}

          {state.kind === 'done' && (
            <div className="space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {state.already ? 'You have already shown interest' : 'Thank you for your interest!'}
                </h3>
                <p className="mt-1 text-xs text-gray-500">{property.title} — {code}</p>
              </div>
              {state.leadId && <p className="text-sm text-gray-600">Your reference: <b className="text-gray-900">{state.leadId}</b></p>}
              <div className="rounded-xl bg-blue-50 px-4 py-3 text-left text-sm text-[#0f3557]">
                <p className="flex items-center gap-2 font-semibold"><Clock className="h-4 w-4 shrink-0" /> What happens next</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-[13px] leading-relaxed">
                  <li>A relationship manager calls you on your registered number, usually within 24 hours.</li>
                  <li>They understand your budget, purpose and timeline, and check with the owner.</li>
                  <li>If it suits both sides, they arrange a meeting or site visit.</li>
                </ol>
                <p className="mt-2 text-[12px] text-[#0f3557]/80">Track progress under My Interests in your dashboard.</p>
              </div>
              <button
                onClick={onClose}
                className="w-full rounded-xl bg-[#0f3557] py-2.5 text-sm font-semibold text-white transition hover:bg-[#0d2e4a]"
              >
                Done
              </button>
              {state.leadId && (
                <a
                  href={whatsappEnquiryLink(state.leadId, code, property.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => markWhatsapp({ id: state.leadId! })}
                  className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#1ebe5d] hover:underline"
                >
                  <MessageCircle size={14} /> Can&apos;t wait? Chat with us on WhatsApp
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
