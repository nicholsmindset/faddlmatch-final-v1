import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const messagingApi = createApi({
  reducerPath: 'messagingApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1/messaging',
  }),
  endpoints: (builder) => ({}),
});

export const {} = messagingApi;