import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { RootState } from "../store";
import { setLogOut } from "../features/auth/authSlice";
import { clearDashboardSession } from "@/src/lib/dashboard-auth";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set("authorization", `Bearer ${token}`);
    return headers;
  },
});

// Expired / revoked session: drop the token and the dashboard session so the UI asks to log in again.
// ponytail: logs out on 401 instead of using the refresh token; add a refresh retry if sessions feel short.
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extra) => {
  const result = await rawBaseQuery(args, api, extra);
  if (result.error?.status === 401 && (api.getState() as RootState).auth.token) {
    api.dispatch(setLogOut());
    clearDashboardSession();
  }
  return result;
};

export const baseApi = createApi({
  reducerPath: "baseApi",
  tagTypes: ["Property", "Inquiry", "Requirement", "Shortlist"],
  refetchOnMountOrArgChange: true,
  baseQuery,
  endpoints: () => ({}),
});
