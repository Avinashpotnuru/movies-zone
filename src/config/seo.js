import { getCollection } from "@/config/collections";
import { tmdbImageUrl } from "@/config/site";
import { tmdbFetch } from "@/server/tmdb/client";

// Accepts the historical "path?query" shape and delegates credentials,
// retries, and error handling to the server-only TMDB client.
const fetchJson = async (endpoint) => {
  const [path, search] = String(endpoint).split("?");

  try {
    return await tmdbFetch(path, {
      query: search ? new URLSearchParams(search) : undefined,
      // SEO metadata is used by statically generated pages; keep it cacheable.
      cache: "force-cache",
    });
  } catch {
    return null;
  }
};

const firstFeaturedImage = (data) => {
  const movie = data?.results?.[0];
  return {
    image:
      tmdbImageUrl(movie?.backdrop_path, "original") ||
      tmdbImageUrl(movie?.poster_path, "w500"),
    totalResults: data?.total_results ?? 0,
  };
};

export const fetchMovieSeoMeta = (id) => fetchJson(`movie/${id}`);

export const fetchMovieImagesSeoMeta = (id) => fetchJson(`movie/${id}/images`);

export const fetchTvSeoMeta = (id) => fetchJson(`tv/${id}`);

export const fetchTvImagesSeoMeta = (id) => fetchJson(`tv/${id}/images`);

export const fetchPersonSeoMeta = (id) => fetchJson(`person/${id}`);

export const fetchGenreSeoMeta = async (id) => {
  const data = await fetchJson("genre/movie/list");
  const genre = (data?.genres ?? []).find(
    (item) => String(item.id) === String(id)
  );
  return genre ?? null;
};

export const fetchGenreCollectionSeoMeta = (id) =>
  fetchJson(
    `discover/movie?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc&with_genres=${encodeURIComponent(
      id
    )}`
  ).then(firstFeaturedImage);

export const fetchSpecialCollectionSeoMeta = (page) => {
  const language = getCollection(page)?.code || page;

  return fetchJson(
    `discover/movie?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc&with_origin_country=IN&with_original_language=${encodeURIComponent(
      language
    )}`
  ).then(firstFeaturedImage);
};

export const fetchSearchSeoMeta = (term, page = 1) =>
  fetchJson(
    `search/multi?query=${encodeURIComponent(
      term || ""
    )}&include_adult=false&page=${page}`
  ).then(firstFeaturedImage);
