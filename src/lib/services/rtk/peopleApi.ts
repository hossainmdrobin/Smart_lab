import { createApi } from "@reduxjs/toolkit/query/react";
import { authBaseQuery } from "@/src/lib/auth/baseQuery";

export interface Person {
  _id: string;
  fullName: string;
  role: string;
  status: string;
  bio?: string;
  focusArea?: string;
  education?: string;
  email?: string;
  orcid?: string;
  googleScholar?: string;
  github?: string;
  personalWebsite?: string;
  socialLinks?: Array<{ name: string; link: string }>;
  photo?: string;
  cv?: string;
  selectedPublications?: string[];
  order: number;
  createdAt: string;
  updatedAt: string;
}

export const peopleApi = createApi({
  reducerPath: "peopleApi",
  baseQuery: authBaseQuery,
  tagTypes: ["People"],
  endpoints: (builder) => ({
    getPeople: builder.query<Person[], void>({
      query: () => "/people",
      transformResponse: (response: { data: Person[] }) => response.data,
      providesTags: ["People"],
    }),
    createPerson: builder.mutation<Person, Partial<Person>>({
      query: (body) => ({
        url: "/people",
        method: "POST",
        body,
      }),
      transformResponse: (response: { data: Person }) => response.data,
      invalidatesTags: ["People"],
    }),
    updatePerson: builder.mutation<Person, { id: string; data: Partial<Person> }>({
      query: ({ id, data }) => ({
        url: `/people/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: { data: Person }) => response.data,
      invalidatesTags: ["People"],
    }),
    deletePerson: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/people/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: { success: boolean } }) => response.data,
      invalidatesTags: ["People"],
    }),
  }),
});

export const {
  useGetPeopleQuery,
  useCreatePersonMutation,
  useUpdatePersonMutation,
  useDeletePersonMutation,
} = peopleApi;
