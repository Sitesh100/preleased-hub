'use client';

import { useMemo, useState } from 'react';
import { Building2, CheckCircle2, Clock3, MapPin, Pencil, Plus, RefreshCw, Trash2, X, XCircle } from 'lucide-react';
import Pagination, { pageInfo } from '@/src/components/shared/Pagination';
import StatCard from './StatCard';
import Badge from './Badge';
import PropertyListingForm, {
  type PropertyFormInitialValues,
} from '@/src/components/post-property/PropertyListingForm';
import {
  useConfirmPropertyMutation,
  useDeletePropertyMutation,
  usePropertyViewQuery,
} from '@/src/redux/features/property/propertyApi';

interface ApiPropertyItem {
  [key: string]: unknown;
  id: string;
  owner_company_name?: string;
  phone_number?: string;
  email_address?: string;
  property_name?: string;
  city?: string;
  full_address?: string;
  expected_price_rent?: string | number;
  rooms_keys?: string | number;
  rooms?: string | number;
  built_up_area?: string | number;
  listing_type?: string | number;
  selling_price?: string | number;
  expected_monthly_rent?: string | number;
  current_occupancy_percent?: string | number;
  current_monthly_income?: string | number;
  intent?: string | number;
  property_type?: string | number;
  status?: string;
  approval_status?: string;
}

interface DashboardPropertyRow {
  id: string;
  name: string;
  location: string;
  price: string;
  status: string;
  type: string;
  area: string;
  interested: number;
  raw: ApiPropertyItem;
  completeness: number | null;
  expiry: { label: string; urgent: boolean } | null; // approved listings with an expiry date only
}

const DAY = 86_400_000;
const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Approved listings stay live until expires_at; within 14 days (or after) the owner is asked to reconfirm.
function expiryOf(item: ApiPropertyItem): DashboardPropertyRow['expiry'] {
  const expires = typeof item.expires_at === 'string' ? item.expires_at : null;
  if (!expires || mapStatus(item) !== 'Active') return null;
  const days = Math.ceil((new Date(expires).getTime() - Date.now()) / DAY);
  if (days <= 0) return { label: `Expired ${shortDate(expires)} — hidden from the site`, urgent: true };
  return { label: `Live until ${shortDate(expires)}`, urgent: days <= 14 };
}

function extractApiPropertyList(payload: unknown): ApiPropertyItem[] {
  const root = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null;
  const data = root && 'data' in root ? root.data : payload;

  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    .map((record) => {
    return {
      ...record,
      id: String(record.id ?? ''),
      owner_company_name: typeof record.owner_company_name === 'string' ? record.owner_company_name : '',
      phone_number: typeof record.phone_number === 'string' ? record.phone_number : '',
      email_address: typeof record.email_address === 'string' ? record.email_address : '',
      property_name: typeof record.property_name === 'string' ? record.property_name : '',
      city: typeof record.city === 'string' ? record.city : '',
      full_address: typeof record.full_address === 'string' ? record.full_address : '',
      expected_price_rent:
        typeof record.expected_price_rent === 'number' || typeof record.expected_price_rent === 'string'
          ? record.expected_price_rent
          : '',
      selling_price: typeof record.selling_price === 'number' || typeof record.selling_price === 'string' ? record.selling_price : undefined,
      expected_monthly_rent: typeof record.expected_monthly_rent === 'number' || typeof record.expected_monthly_rent === 'string' ? record.expected_monthly_rent : undefined,
      rooms_keys: typeof record.rooms_keys === 'number' || typeof record.rooms_keys === 'string' ? record.rooms_keys : '',
      rooms: typeof record.rooms === 'number' || typeof record.rooms === 'string' ? record.rooms : undefined,
      built_up_area: typeof record.built_up_area === 'number' || typeof record.built_up_area === 'string' ? record.built_up_area : undefined,
      listing_type: typeof record.listing_type === 'number' || typeof record.listing_type === 'string' ? record.listing_type : undefined,
      current_occupancy_percent:
        typeof record.current_occupancy_percent === 'number' ||
        typeof record.current_occupancy_percent === 'string'
          ? record.current_occupancy_percent
          : '',
      current_monthly_income:
        typeof record.current_monthly_income === 'number' ||
        typeof record.current_monthly_income === 'string'
          ? record.current_monthly_income
          : '',
      intent: typeof record.intent === 'number' || typeof record.intent === 'string' ? record.intent : '',
      property_type:
        typeof record.property_type === 'number' || typeof record.property_type === 'string'
          ? record.property_type
          : '',
      status: typeof record.status === 'string' ? record.status : '',
      approval_status: typeof record.approval_status === 'string' ? record.approval_status : '',
    };
  });
}

function formatPrice(value: string | number | undefined) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue) || numericValue <= 0) return 'N/A';
  return `₹${numericValue.toLocaleString('en-IN')}`;
}

function mapListingType(value: string | number | undefined) {
  const normalized = String(value ?? '').toLowerCase();
  if (normalized === '1' || normalized === 'sell') return 'Sell';
  if (normalized === '2' || normalized === 'lease') return 'Lease';
  if (normalized === '3' || normalized === 'preleased' || normalized === 'pre-leased') return 'Pre-Leased';
  return 'Sell';
}

function formatPriceForListing(item: ApiPropertyItem) {
  const listing = item.listing_type ?? item.intent;
  const listingKey = Number(listing || 0);

  if (listingKey === 1) {
    // Sell
    if (item.selling_price !== undefined && String(item.selling_price).trim() !== '') return formatPrice(item.selling_price);
    if (item.expected_price_rent !== undefined && String(item.expected_price_rent).trim() !== '') return formatPrice(item.expected_price_rent);
    return 'N/A';
  }

  if (listingKey === 2) {
    // Lease / Rent — show monthly rent
    if (item.expected_monthly_rent !== undefined && String(item.expected_monthly_rent).trim() !== '') return `${formatPrice(item.expected_monthly_rent)}/mo`;
    if (item.current_monthly_income !== undefined && String(item.current_monthly_income).trim() !== '') return `${formatPrice(item.current_monthly_income)}/mo`;
    return 'N/A';
  }

  // Pre-leased: asking price (the API's selling_price), else the older fields
  if (item.selling_price != null && String(item.selling_price).trim() !== '') return formatPrice(item.selling_price);
  if (item.current_monthly_income !== undefined && String(item.current_monthly_income).trim() !== '') return `${formatPrice(item.current_monthly_income)}/mo`;
  if (item.expected_price_rent !== undefined && String(item.expected_price_rent).trim() !== '') return formatPrice(item.expected_price_rent);
  return 'N/A';
}

function mapPropertyType(value: string | number | undefined) {
  const normalized = String(value ?? '').toLowerCase();
  if (normalized === '1' || normalized === 'hotel') return 'Hotel';
  if (normalized === '2' || normalized === 'resort') return 'Resort';
  if (normalized === '3' || normalized === 'villa') return 'Villa';
  if (normalized === '4' || normalized === 'service apartment') return 'Service Apartment';
  if (normalized === '5' || normalized === 'holiday home') return 'Holiday Home';
  return 'Property';
}

function mapStatus(property: ApiPropertyItem) {
  const rawStatus = (property.approval_status || property.status || '').toLowerCase().trim();
  if (rawStatus.includes('active') || rawStatus.includes('approved')) return 'Active';
  if (rawStatus.includes('reject')) return 'Rejected';
  if (rawStatus.includes('sold')) return 'Sold';
  if (rawStatus.includes('pending') || rawStatus.includes('review')) return 'Pending';
  return 'Pending';
}

function toFormInitialValues(property: ApiPropertyItem): PropertyFormInitialValues {
  return {
    ...(property as PropertyFormInitialValues),
    id: property.id,
    photos: ((property as { documents?: { id: string | number; document_file?: string }[] }).documents ?? [])
      .filter((d) => d.document_file)
      .map((d) => ({
        id: String(d.id),
        url: /^https?:\/\//.test(d.document_file!) ? d.document_file! : `${process.env.NEXT_PUBLIC_MEDIA_BASE_URL || ''}${d.document_file}`,
      })),
    owner_company_name: property.owner_company_name ?? '',
    phone_number: property.phone_number ?? '',
    email_address: property.email_address ?? '',
    property_name: property.property_name ?? '',
    city: property.city ?? '',
    full_address: property.full_address ?? '',
    expected_price_rent: property.expected_price_rent ?? '',
    rooms_keys: property.rooms_keys ?? '',
    current_occupancy_percent: property.current_occupancy_percent ?? '',
    current_monthly_income: property.current_monthly_income ?? '',
    intent: property.intent ?? '',
    property_type: property.property_type ?? '',
  };
}

export default function PropertiesTab() {
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<PropertyFormInitialValues | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, refetch } = usePropertyViewQuery({ page, page_size: 10 });
  // Counts over every page, from the server.
  const summary = ((data as { summary?: Record<string, number> } | undefined)?.summary ?? {}) as Record<string, number>;
  const n = (k: string) => String(summary[k] ?? 0);

  const [deleteProperty, { isLoading: isDeleting }] = useDeletePropertyMutation();
  const [confirmProperty, { isLoading: isConfirming }] = useConfirmPropertyMutation();

  async function handleConfirm(propertyId: string) {
    setRowError(null);
    try {
      await confirmProperty(propertyId).unwrap();
    } catch (error) {
      const apiError = error as { data?: { message?: string }; error?: string };
      setRowError(apiError?.data?.message ?? apiError?.error ?? 'Unable to confirm the listing. Please try again.');
    }
  }

  const properties = useMemo(() => extractApiPropertyList(data), [data]);

  const rows = useMemo<DashboardPropertyRow[]>(
    () =>
      properties.map((property) => {
        const listingLabel = mapListingType(property.listing_type ?? property.intent);
        const areaLabel = property.built_up_area && String(property.built_up_area).trim() !== ''
          ? `${String(property.built_up_area)} sq ft`
          : property.rooms !== undefined && String(property.rooms).trim() !== ''
          ? `${String(property.rooms)} rooms`
          : property.rooms_keys
          ? `${property.rooms_keys} Keys`
          : 'N/A';

        return {
          id: property.id,
          name: property.property_name?.trim() || 'Untitled Property',
          location: `${property.city || 'Unknown City'}${property.full_address ? `, ${property.full_address}` : ''}`,
          price: formatPriceForListing(property),
          status: mapStatus(property),
          type: listingLabel,
          area: areaLabel,
          interested: 0,
          raw: property,
          completeness: (property.completeness as { percent?: number } | undefined)?.percent ?? null,
          expiry: expiryOf(property),
        };
      }),
    [properties]
  );


  async function handleDelete(propertyId: string) {
    setRowError(null);
    try {
      await deleteProperty(propertyId).unwrap();
      await refetch();
    } catch (error) {
      const apiError = error as { data?: { message?: string }; error?: string };
      setRowError(apiError?.data?.message ?? apiError?.error ?? 'Unable to delete property. Please try again.');
    }
  }

  function handleEdit(property: DashboardPropertyRow) {
    setEditingProperty(toFormInitialValues(property.raw));
    setShowForm(true);
    setRowError(null);
  }

  function handleAddListing() {
    setEditingProperty(null);
    setShowForm((prev) => !prev);
    setRowError(null);
  }

  async function handleFormSuccess() {
    setShowForm(false);
    setEditingProperty(null);
    await refetch();
  }

  function handleCancelEdit() {
    setEditingProperty(null);
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Listings" value={n('total')} sub={`${n('approved')} active`} icon={Building2} tone="blue" />
        <StatCard label="Active" value={n('approved')} sub="approved and live" icon={CheckCircle2} tone="green" />
        <StatCard label="Pending" value={n('pending')} sub="awaiting admin review" icon={Clock3} tone="amber" />
        <StatCard label="Rejected" value={n('rejected')} sub="needs correction and resubmit" icon={XCircle} tone="red" />
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">My Listings</h2>
            <p className="text-xs text-slate-500">Listings go live after PreleaseHub reviews them.</p>
          </div>
          <button
            onClick={handleAddListing}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0f3557] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0d2e4a]"
          >
            {showForm ? <><X className="h-4 w-4" /> Close Form</> : <><Plus className="h-4 w-4" /> Add Listing</>}
          </button>
        </div>

        {showForm && (
          <div className="mb-5">
            {editingProperty && (
              <p className="mb-3 text-sm text-slate-500">Saving sends your changes to our team for review.</p>
            )}
            <PropertyListingForm
              key={editingProperty?.id ?? 'new'}
              submitLabel={editingProperty ? 'Save changes' : 'Submit for review'}
              initialValues={editingProperty}
              onSuccess={handleFormSuccess}
              onCancel={editingProperty ? handleCancelEdit : undefined}
            />
          </div>
        )}

        {rows.some((r) => r.expiry?.urgent) && (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            <p className="font-semibold">Please confirm your listings are still available</p>
            <p className="mt-1 text-amber-800">
              Listings stay on the site for a fixed period so buyers only see current properties. Use{' '}
              <b>Still available</b> on a listing below to keep it live; expired ones return immediately.
            </p>
          </div>
        )}

        {rowError && <p className="mb-3 text-sm text-red-600">{rowError}</p>}

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Property</th>
                <th className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 md:table-cell">Listing Type</th>
                <th className="hidden px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 lg:table-cell">Area</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Price</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Status</th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td className="px-5 py-8 text-sm text-gray-500" colSpan={6}>
                    Loading properties...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td className="px-5 py-8 text-sm text-gray-500" colSpan={6}>
                    No properties yet — click <b>Add Listing</b> to post your first property.
                  </td>
                </tr>
              ) : (
                rows.map((property) => (
                  <tr
                    key={property.id}
                    className="border-b border-slate-100 transition-colors last:border-0 hover:bg-blue-50/40"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Building2 className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">{property.name}</p>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
                            <MapPin className="h-3 w-3 shrink-0" /> {property.location}
                          </p>
                          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                            {property.completeness != null && (
                              <span title="How much information the listing has. Not a verification.">{property.completeness}% complete</span>
                            )}
                            {property.expiry && (
                              <span className={property.expiry.urgent ? 'font-semibold text-amber-700' : ''}>{property.expiry.label}</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-5 py-4 md:table-cell"><span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{property.type}</span></td>
                    <td className="hidden px-5 py-4 text-xs text-gray-600 lg:table-cell">{property.area}</td>
                    <td className="px-5 py-4 text-sm font-bold text-black">{property.price}</td>
                    <td className="px-5 py-4">
                      <Badge status={property.status} />
                    </td>
                    
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        {property.expiry?.urgent && (
                          <button
                            className="mr-1 inline-flex h-8 items-center gap-1 rounded-lg bg-amber-100 px-2.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-200 disabled:opacity-60"
                            onClick={() => handleConfirm(property.id)}
                            disabled={isConfirming}
                          >
                            <RefreshCw className="h-3.5 w-3.5" /> Still available
                          </button>
                        )}
                        <button
                          aria-label="Edit"
                          title="Edit"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                          onClick={() => handleEdit(property)}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          aria-label="Delete"
                          title="Delete"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                          onClick={() => window.confirm(`Delete "${property.name}"?`) && handleDelete(property.id)}
                          disabled={isDeleting}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className={isFetching ? 'opacity-60' : ''}>
          <Pagination pagination={pageInfo(data)} onPageChange={setPage} noun="listings" />
        </div>
      </div>
    </div>
  );
}
