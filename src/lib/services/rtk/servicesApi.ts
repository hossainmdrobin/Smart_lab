import { createApi } from "@reduxjs/toolkit/query/react";
import { authBaseQuery } from "@/src/lib/auth/baseQuery";

export interface Faq {
  question: string;
  answer: string;
}

export interface DemoResult {
  id: string;
  media: string | { id: string; url: string; altText?: string } | null;
  description: string;
}

export interface Service {
  _id: string;
  id: string;
  slug: string;
  title: string;
  description: string;
  overview: string;
  keywords: string[];
  type: string;
  category: string;
  image: string | { id: string; url: string; altText?: string } | null;
  keyFeatures: string[];
  demoResult: DemoResult[];
  frequentlyAskedQuestions: Faq[];
  status: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export const servicesApi = createApi({
  reducerPath: "servicesApi",
  baseQuery: authBaseQuery,
  tagTypes: ["Services"],
  endpoints: (builder) => ({
    getServices: builder.query<Service[], { scope?: string }>({
      query: ({ scope }) => {
        const params = scope ? `?scope=${encodeURIComponent(scope)}` : "";
        return `/services${params}`;
      },
      transformResponse: (response: { data: Service[] }) => response.data,
      providesTags: ["Services"],
    }),
    getService: builder.query<Service, string>({
      query: (id) => `/services/${id}`,
      transformResponse: (response: { data: Service }) => response.data,
    }),
    createService: builder.mutation<Service, Partial<Service>>({
      query: (body) => ({
        url: "/services",
        method: "POST",
        body,
      }),
      transformResponse: (response: { data: Service }) => response.data,
      invalidatesTags: ["Services"],
    }),
    updateService: builder.mutation<Service, { id: string; data: Partial<Service> }>({
      query: ({ id, data }) => ({
        url: `/services/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: { data: Service }) => response.data,
      invalidatesTags: ["Services"],
    }),
    deleteService: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/services/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: { success: boolean } }) => response.data,
      invalidatesTags: ["Services"],
    }),
  }),
});

export const {
  useGetServicesQuery,
  useGetServiceQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} = servicesApi;
