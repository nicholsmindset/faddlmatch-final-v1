import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const profileApi = createApi({
  reducerPath: 'profileApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1/profiles',
  }),
  endpoints: (builder) => ({}),
});

export const {} = profileApi;