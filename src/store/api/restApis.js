"use client";
//redux imports

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Same-origin proxy: TMDB credentials stay on the server.
const baseUrl = "/api/tmdb";

const restApi = createApi({
  reducerPath: "restApi",
  baseQuery: fetchBaseQuery({
    baseUrl,
  }),

  endpoints: (builder) => ({
    getMovies: builder.query({
      query: (data) => `movie/${data.tab}?page=${data.pageId}`,
    }),

    getTvList: builder.query({
      query: (data = {}) =>
        `tv/${data.tab || "popular"}?page=${data.page || 1}&language=en-US`,
    }),

    discoverMovies: builder.query({
      query: (filters = {}) => {
        const params = new URLSearchParams({
          include_adult: "false",
          include_video: "false",
          language: "en-US",
          page: String(filters.page || 1),
          sort_by: filters.sortBy || "popularity.desc",
        });

        if (filters.withGenres?.length) {
          params.set("with_genres", filters.withGenres.join(","));
        }
        if (filters.releaseFrom) {
          params.set("primary_release_date.gte", `${filters.releaseFrom}-01-01`);
        }
        if (filters.releaseTo) {
          params.set("primary_release_date.lte", `${filters.releaseTo}-12-31`);
        }
        if (filters.voteAverageGte) {
          params.set("vote_average.gte", String(filters.voteAverageGte));
        }
        if (filters.voteAverageLte) {
          params.set("vote_average.lte", String(filters.voteAverageLte));
        }
        if (filters.voteCountGte) {
          params.set("vote_count.gte", String(filters.voteCountGte));
        }
        if (filters.originalLanguage) {
          params.set("with_original_language", filters.originalLanguage);
        }
        if (filters.originCountry) {
          params.set("with_origin_country", filters.originCountry);
        }

        return `discover/movie?${params.toString()}`;
      },
    }),
    getMovieFullDetailsById: builder.query({
      query: (data) =>
        `movie/${data.id}?append_to_response=credits,similar,videos`,
    }),

    getTvFullDetailsById: builder.query({
      query: (data) =>
        `tv/${data.id}?append_to_response=credits,similar,videos`,
    }),

    getSearchMovies: builder.query({
      query: (data) =>
        `search/movie?query=${encodeURIComponent(
          data.searchInput || ""
        )}&include_adult=false&page=${data.pageId || 1}`,
    }),

    getSearchMulti: builder.query({
      query: (data) =>
        `search/multi?query=${encodeURIComponent(
          data.searchInput || ""
        )}&include_adult=false&page=${data.pageId || 1}`,
    }),

    getMovieImages: builder.query({
      query: (data) => `movie/${data.id}/images`,
    }),

    getTvImages: builder.query({
      query: (data) => `tv/${data.id}/images`,
    }),

    getGenres: builder.query({
      query: () => `genre/movie/list`,
    }),
    getGenresMovies: builder.query({
      query: (data) =>
        `discover/movie?include_adult=false&include_video=false&language=en-US&page=${data.pageId}&sort_by=popularity.desc&with_genres=${data.id}`,
    }),
    getTrendingMovies: builder.query({
      query: (data) => `trending/movie/${data?.trending}`,
    }),

    getCastFullDetails: builder.query({
      query: (data) =>
        `person/${data?.id}?append_to_response=combined_credits,external_ids,images`,
    }),
  }),
});

export const {
  useGetMoviesQuery,
  useGetTvListQuery,
  useDiscoverMoviesQuery,
  useGetSearchMoviesQuery,
  useGetSearchMultiQuery,
  useGetMovieImagesQuery,
  useGetTvImagesQuery,
  useGetGenresQuery,
  useGetGenresMoviesQuery,
  useGetMovieFullDetailsByIdQuery,
  useGetTvFullDetailsByIdQuery,
  useGetTrendingMoviesQuery,
  useGetCastFullDetailsQuery,
} = restApi;

export default restApi;
