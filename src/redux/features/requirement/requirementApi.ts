import { baseApi } from "@/src/redux/api/baseApi";
import type { MyRequirement, RequirementType } from "@/src/lib/requirements";

export interface ICreateRequirementRequest {
  type: RequirementType;
  company: string;
  designation: string;
  email: string;
  locations: string;
  property_types: number[];
  keys_min: string;
  keys_max: string;
  commercial_models: string[];
  budget_basis: "total" | "monthly_rent";
  budget_min: number | "";
  budget_max: number | "";
  property_condition: string;
  timeline: string;
  extra_requirements: string;
  consent: boolean;
  consent_to_share: boolean;
}

interface Envelope<T> {
  status: boolean;
  message: string;
  data: T;
}

const requirementApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createRequirement: builder.mutation<Envelope<MyRequirement>, ICreateRequirementRequest>({
      query: (body) => ({ url: "/user/v1/requirement/requirement_create/", method: "POST", body }),
      invalidatesTags: ["Requirement"],
    }),
    getMyRequirements: builder.query<Envelope<MyRequirement[]>, void>({
      query: () => ({ url: "/user/v1/requirement/my_requirements/", method: "GET" }),
      providesTags: ["Requirement"],
    }),
  }),
});

export const { useCreateRequirementMutation, useGetMyRequirementsQuery } = requirementApi;
