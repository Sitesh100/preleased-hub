import { baseApi } from "@/src/redux/api/baseApi";


export interface ICreatePropertyRequest {
  property_name: string;
  city: string;
  location: string;
  property_type: string | number;
  rooms: string | number;
  built_up_area: string | number;
  total_plot_area?: string | number;
  listing_type: string | number;
  selling_price: string | number;
  expected_monthly_rent: string | number;
  security_deposit: string | number;
  annual_rental_income: string | number;
  lock_in_period: string | number;
  owner_company_name: string;
  phone_number: string;
  email_address: string;
  property_description: string;
  uploaded_documents: File | File[];
}

export interface IUpdatePropertyRequest extends Partial<ICreatePropertyRequest> {
  id: string;
  delete_document_ids?: string[]; // saved photos to remove; the API only touches this listing's photos
}

export const LEAD_ROLES = ["Buyer / Investor", "Hotel Operator", "Tenant / Lessee"] as const;
export const LEAD_INTERESTS = ["Purchase", "Lease", "Operate", "Investment"] as const;
export const LEAD_BUDGETS = ["Below ₹50 lakh", "₹50 lakh–₹1 Crore", "₹1–2 Crore", "₹2–5 Crore", "Above ₹5 Crore", "To be discussed"] as const;
export const LEAD_TIMELINES = ["Immediately", "Within 30 days", "Within 3 months", "Exploring options"] as const;

// "I am Interested" form. Creates a CRM lead (PHL-…) linked to the property, its lister and the prospect.
export interface ICreateInquiryRequest {
  property: string;
  name: string;
  mobile: string;
  prospect_role: (typeof LEAD_ROLES)[number];
  interest: (typeof LEAD_INTERESTS)[number];
  budget: string;
  timeline: string;
  notes: string;
  consent: boolean;
}

export interface IMarkWhatsappRequest {
  id: string; // lead id
}

// Opt-in paging: send page to get { pagination: {page, page_size, total, total_pages}, summary? } back.
export interface IPageParams {
  page?: number;
  page_size?: number;
}

export interface IFilterPropertiesRequest extends IPageParams {
  city?: string;
  property_type?: string | number;
  listing_type?: string | number;
  area?: string | number;
  state?: string;
  rooms_min?: string | number;
  rooms_max?: string | number;
  price_min?: number; // rupees
  price_max?: number;
  rent_min?: number; // rupees per month
  rent_max?: number;
  operational_status?: string;
  lease_structure?: string;
}

export interface IMyInquiryItem {
  id?: string | number;
  status?: string;
  [key: string]: unknown;
}

export type IGetMyInquiriesResponse =
  | IMyInquiryItem[]
  | {
      status?: boolean;
      message?: string;
      data?: IMyInquiryItem[] | null;
      results?: IMyInquiryItem[] | null;
      [key: string]: unknown;
    };

export type IGetSellerReceivedInquiriesResponse = IGetMyInquiriesResponse;

export interface ICreatePropertyResponse {
  status?: boolean;
  message?: string;
  data?: unknown;
}

export type IViewPropertyResponse = unknown;
export type IUpdatePropertyResponse = ICreatePropertyResponse;
export type IDeletePropertyResponse = ICreatePropertyResponse;
export type ICreateInquiryResponse = ICreatePropertyResponse;
export type IGetMyInquiriesQueryResponse = IGetMyInquiriesResponse;
export type IGetSellerReceivedInquiriesQueryResponse = IGetSellerReceivedInquiriesResponse;
export type IMarkWhatsappResponse = ICreatePropertyResponse;
export type IFilterPropertiesResponse = unknown;
export type IPropertyViewResponse = unknown;
export type IGetFeaturedPropertiesResponse = unknown;


function appendFormData<T extends object>(body: T) {
  const formData = new FormData();

  Object.entries(body as Record<string, unknown>).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => formData.append(key, item));
      return;
    }

    const isFile = typeof File !== "undefined" && value instanceof File;
    formData.append(key, isFile ? value : String(value));
  });

  return formData;
}


const propertyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createProperty: builder.mutation<ICreatePropertyResponse, ICreatePropertyRequest>({
      query: (body: ICreatePropertyRequest) => ({
        url: "/user/v1/property/listing/property_create/",
        method: "POST",
        body: appendFormData(body),
      }),
      transformResponse: (response: ICreatePropertyResponse) => response,
      invalidatesTags: ["Property"],
    }),

    viewProperty: builder.query<IViewPropertyResponse, void>({
      query: () => ({
        url: "/user/v1/property/listing/approve_property_view/",
        method: "GET",
      }),
      transformResponse: (response: IViewPropertyResponse) => response,
      providesTags: ["Property"],
    }),

    propertyView: builder.query<IPropertyViewResponse, IPageParams | void>({
      query: (params) => ({
        url: "/user/v1/property/listing/property_view/",
        method: "GET",
        params: params || undefined,
      }),
      transformResponse: (response: IPropertyViewResponse) => response,
      providesTags: ["Property"],
    }),

    updateProperty: builder.mutation<IUpdatePropertyResponse, IUpdatePropertyRequest>({
      query: (body: IUpdatePropertyRequest) => ({
        url: "/user/v1/property/listing/property_update/",
        method: "PATCH",
        body: appendFormData(body),
      }),
      transformResponse: (response: IUpdatePropertyResponse) => response,
      invalidatesTags: ["Property"],
    }),

    // Owner confirms the listing is still available: restarts its validity period.
    confirmProperty: builder.mutation<ICreatePropertyResponse, string>({
      query: (id: string) => ({ url: `/user/v1/property/listing/property_confirm/${id}/`, method: "PATCH" }),
      invalidatesTags: ["Property"],
    }),

    deleteProperty: builder.mutation<IDeletePropertyResponse, string>({
      query: (id: string) => ({
        url: `/user/v1/property/listing/property_delete/${id}/`,
        method: "DELETE",
      }),
      transformResponse: (response: IDeletePropertyResponse) => response,
      invalidatesTags: ["Property"],
    }),

    createInquiry: builder.mutation<ICreateInquiryResponse, ICreateInquiryRequest>({
      query: (body: ICreateInquiryRequest) => ({
        url: "/user/v1/property/inquiry/inquiry_create/",
        method: "POST",
        body,
      }),
      transformResponse: (response: ICreateInquiryResponse) => response,
      invalidatesTags: ["Inquiry"],
    }),

    getMyInquiries: builder.query<IGetMyInquiriesQueryResponse, IPageParams | void>({
      query: (params) => ({
        url: "/user/v1/property/inquiry/my_inquiries/",
        method: "GET",
        params: params || undefined,
      }),
      transformResponse: (response: IGetMyInquiriesQueryResponse) => response,
      providesTags: ["Inquiry"],
    }),

    getSellerReceivedInquiries: builder.query<IGetSellerReceivedInquiriesQueryResponse, IPageParams | void>({
      query: (params) => ({
        url: "/user/v1/property/inquiry/seller_received_inquiries/",
        method: "GET",
        params: params || undefined,
      }),
      transformResponse: (response: IGetSellerReceivedInquiriesQueryResponse) => response,
      providesTags: ["Inquiry"],
    }),

    markWhatsappInitiated: builder.mutation<IMarkWhatsappResponse, IMarkWhatsappRequest>({
      query: (body: IMarkWhatsappRequest) => ({
        url: "/user/v1/property/inquiry/inquiry_whatsapp/",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Inquiry"],
    }),

    getFeaturedProperties: builder.query<IGetFeaturedPropertiesResponse, void>({
      query: () => ({
        url: "/user/v1/property/listing/featured_property_view/",
        method: "GET",
      }),
      transformResponse: (response: IGetFeaturedPropertiesResponse) => response,
      providesTags: ["Property"],
    }),

    filterProperties: builder.query<IFilterPropertiesResponse, IFilterPropertiesRequest>({
      query: (params: IFilterPropertiesRequest) => ({
        url: "/user/v1/property/listing/filter_properties/",
        method: "GET",
        params,
      }),
      transformResponse: (response: IFilterPropertiesResponse) => response,
      providesTags: ["Property"],
    }),

  }),
});

export const {
  useCreatePropertyMutation,
  usePropertyViewQuery,
  useViewPropertyQuery,
  useUpdatePropertyMutation,
  useDeletePropertyMutation,
  useConfirmPropertyMutation,
  useCreateInquiryMutation,
  useGetMyInquiriesQuery,
  useGetSellerReceivedInquiriesQuery,
  useMarkWhatsappInitiatedMutation,
  useFilterPropertiesQuery,
  useLazyFilterPropertiesQuery,
  useGetFeaturedPropertiesQuery,
} = propertyApi;
