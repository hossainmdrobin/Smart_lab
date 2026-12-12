import { createApi } from "@reduxjs/toolkit/query/react";
import { authBaseQuery } from "@/src/lib/auth/baseQuery";

export const settingsApi = createApi({
  reducerPath: "settingsApi",
  baseQuery: authBaseQuery,
  tagTypes: ["Settings"],
  endpoints: (builder) => ({
    getSettings: builder.query<{ settings: Record<string, unknown>; raw: Array<Record<string, unknown>> }, void>({
      query: () => "/settings",
      transformResponse: (response: { data: { settings: Record<string, unknown>; raw: Array<Record<string, unknown>> } }) => response.data,
      providesTags: ["Settings"],
    }),
    updateSetting: builder.mutation<Record<string, unknown>, { key: string; value: unknown; type: "string" | "boolean" | "number" }>({
      query: (body) => ({
        url: "/settings",
        method: "POST",
        body,
      }),
      transformResponse: (response: { data: Record<string, unknown> }) => response.data,
      invalidatesTags: ["Settings"],
    }),
  }),
});

export const { useGetSettingsQuery, useUpdateSettingMutation } = settingsApi;
