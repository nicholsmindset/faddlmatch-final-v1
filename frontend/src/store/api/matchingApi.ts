import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const matchingApi = createApi({
  reducerPath: 'matchingApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1/matching',
  }),
  endpoints: (builder) => ({}),
});

export const {} = matchingApi;