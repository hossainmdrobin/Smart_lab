import { createApi } from "@reduxjs/toolkit/query/react";
import { authBaseQuery } from "@/src/lib/auth/baseQuery";

export interface Author {
  person: string | null;
  name: string;
}

export interface Publication {
  _id: string;
  title: string;
  authors: Author[];
  journal: string;
  year: number;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  publisherUrl?: string;
  type: string;
  status: string;
  researchTags?: string[];
  relatedPeople?: string[];
  relatedProject?: string;
  abstract?: string;
  figure?: string;
  repositoryUrl?: string;
  datasetUrl?: string;
  featured?: boolean;
  featuredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export const publicationsApi = createApi({
  reducerPath: "publicationsApi",
  baseQuery: authBaseQuery,
  tagTypes: ["Publications"],
  endpoints: (builder) => ({
    getPublications: builder.query<Publication[], void>({
      query: () => "/publications",
      transformResponse: (response: { data: Publication[] }) => response.data,
      providesTags: ["Publications"],
    }),
    createPublication: builder.mutation<Publication, Partial<Publication>>({
      query: (body) => ({
        url: "/publications",
        method: "POST",
        body,
      }),
      transformResponse: (response: { data: Publication }) => response.data,
      invalidatesTags: ["Publications"],
    }),
    updatePublication: builder.mutation<Publication, { id: string; data: Partial<Publication> }>({
      query: ({ id, data }) => ({
        url: `/publications/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: { data: Publication }) => response.data,
      invalidatesTags: ["Publications"],
    }),
    deletePublication: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/publications/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: { success: boolean } }) => response.data,
      invalidatesTags: ["Publications"],
    }),
  }),
});

export const {
  useGetPublicationsQuery,
  useCreatePublicationMutation,
  useUpdatePublicationMutation,
  useDeletePublicationMutation,
} = publicationsApi;
