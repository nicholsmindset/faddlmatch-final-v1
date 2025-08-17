import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const subscriptionApi = createApi({
  reducerPath: 'subscriptionApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1/subscriptions',
  }),
  endpoints: (builder) => ({}),
});

export const {} = subscriptionApi;