"use client";

import { usePathname } from "next/navigation";
import { useCallback, useMemo } from "react";

import { useAuth } from "@/components/AuthProvider";
import {
  useGetRatingsQuery,
  useGetWatchlistQuery,
  useRateMovieMutation,
  useRemoveRatingMutation,
  useSetWatchlistMutation,
} from "@/store/api/accountApis";

export const useWatchlistToggle = (id, mediaType = "movie") => {
  const pathname = usePathname();
  const { authenticated, login } = useAuth();
  const { data } = useGetWatchlistQuery({ type: mediaType }, {
    skip: !authenticated,
  });
  const [setWatchlist] = useSetWatchlistMutation();

  const saved = useMemo(
    () =>
      (data?.results ?? []).some(
        (movie) => Number(movie?.id) === Number(id)
      ),
    [data, id]
  );

  const toggleWatchlist = useCallback(() => {
    if (id == null) return;
    if (!authenticated) {
      login(pathname);
      return;
    }

    const mediaId = Number(id);
    if (!Number.isFinite(mediaId)) return;

    setWatchlist({
      media_type: mediaType,
      media_id: mediaId,
      watchlist: !saved,
    });
  }, [authenticated, id, login, pathname, saved, setWatchlist, mediaType]);

  return { saved, toggleWatchlist, authenticated };
};

export const useMovieRating = (id, mediaType = "movie") => {
  const pathname = usePathname();
  const { authenticated, login } = useAuth();
  const { data } = useGetRatingsQuery({ type: mediaType }, {
    skip: !authenticated,
  });
  const [rateMovie, { isLoading: isRating }] = useRateMovieMutation();
  const [removeRating] = useRemoveRatingMutation();

  const rating = useMemo(() => {
    const match = (data?.results ?? []).find(
      (movie) => Number(movie?.id) === Number(id)
    );

    return Number(match?.rating) || 0;
  }, [data, id]);

  const setRating = useCallback(
    (value) => {
      if (id == null) return;
      if (!authenticated) {
        login(pathname);
        return;
      }

      const mediaId = Number(id);
      const next = Number(value);
      if (!Number.isFinite(mediaId) || !Number.isFinite(next)) return;

      if (next <= 0) {
        removeRating({ media_type: mediaType, media_id: mediaId });
      } else {
        rateMovie({ media_type: mediaType, media_id: mediaId, value: next });
      }
    },
    [authenticated, id, login, pathname, rateMovie, removeRating, mediaType]
  );

  return { rating, setRating, authenticated, isRating };
};
