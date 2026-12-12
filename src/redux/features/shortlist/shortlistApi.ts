import { baseApi } from "@/src/redux/api/baseApi";
import type { ApiProperty } from "@/src/types/property";

export type ShortlistItem = ApiProperty & { id: string; shortlist_note: string; shortlisted_at: string };

const shortlistApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getShortlist: builder.query<{ data: ShortlistItem[] }, void>({
      query: () => ({ url: "/user/v1/shortlist/shortlist/", method: "GET" }),
      providesTags: ["Shortlist"],
    }),
    saveShortlist: builder.mutation<unknown, { property: string; note?: string }>({
      query: (body) => ({ url: "/user/v1/shortlist/shortlist/", method: "POST", body }),
      invalidatesTags: ["Shortlist"],
    }),
    removeShortlist: builder.mutation<unknown, string>({
      query: (property) => ({ url: `/user/v1/shortlist/shortlist/${property}/`, method: "DELETE" }),
      invalidatesTags: ["Shortlist"],
    }),
  }),
});

export const { useGetShortlistQuery, useSaveShortlistMutation, useRemoveShortlistMutation } = shortlistApi;
