"use client";

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Same-origin account API. The user's TMDB token stays in an HttpOnly cookie.
const accountApi = createApi({
  reducerPath: "accountApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api/account",
    credentials: "same-origin",
  }),
  tagTypes: ["Favorites", "Watchlist", "Ratings"],
  endpoints: (builder) => ({
    getAccount: builder.query({
      query: () => "",
    }),

    getFavorites: builder.query({
      query: (params = {}) => ({ url: "favorites", params }),
      providesTags: ["Favorites"],
    }),
    setFavorite: builder.mutation({
      query: (body) => ({ url: "favorites", method: "POST", body }),
      invalidatesTags: ["Favorites"],
    }),

    getWatchlist: builder.query({
      query: (params = {}) => ({ url: "watchlist", params }),
      providesTags: ["Watchlist"],
    }),
    setWatchlist: builder.mutation({
      query: (body) => ({ url: "watchlist", method: "POST", body }),
      invalidatesTags: ["Watchlist"],
    }),

    getRatings: builder.query({
      query: (params = {}) => ({ url: "ratings", params }),
      providesTags: ["Ratings"],
    }),
    rateMovie: builder.mutation({
      query: (body) => ({ url: "ratings", method: "POST", body }),
      invalidatesTags: ["Ratings"],
    }),
    removeRating: builder.mutation({
      query: (body) => ({ url: "ratings", method: "DELETE", body }),
      invalidatesTags: ["Ratings"],
    }),
  }),
});

export const {
  useGetAccountQuery,
  useGetFavoritesQuery,
  useSetFavoriteMutation,
  useGetWatchlistQuery,
  useSetWatchlistMutation,
  useGetRatingsQuery,
  useRateMovieMutation,
  useRemoveRatingMutation,
} = accountApi;

export default accountApi;
