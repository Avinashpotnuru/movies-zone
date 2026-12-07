"use client";

import Link from "next/link";
import { useMemo } from "react";

import {
  AiFillStar,
  AiOutlineArrowRight,
  AiOutlineClockCircle,
} from "react-icons/ai";
import { BsFillPlayFill } from "react-icons/bs";
import { MdFavorite, MdOutlineFavorite } from "react-icons/md";

import { useMovieRating, useWatchlistToggle } from "@/hooks/useAccountLists";
import useFavoriteToggle from "@/hooks/useFavoriteToggle";
import {
  useGetMovieFullDetailsByIdQuery,
  useGetTvFullDetailsByIdQuery,
} from "@/store/api/restApis";

const Actions = ({ id, mediaType = "movie" }) => {
  const isTv = mediaType === "tv";
  const movieQuery = useGetMovieFullDetailsByIdQuery({ id }, { skip: isTv });
  const tvQuery = useGetTvFullDetailsByIdQuery({ id }, { skip: !isTv });
  const data = isTv ? tvQuery.data : movieQuery.data;
  const { isFavorite, toggleFavorite } = useFavoriteToggle();
  const { saved: inWatchlist, toggleWatchlist } = useWatchlistToggle(id, mediaType);
  const { rating, setRating, isRating } = useMovieRating(id, mediaType);
  const saved = isFavorite(id);

  const videos = (data?.videos?.results ?? []).filter(
    (video) => video.site === "YouTube" && video.key
  );
  const trailer = videos.find((video) => video.type === "Trailer") ?? videos[0];

  const ratingOptions = useMemo(() => {
    const base = Array.from({ length: 10 }, (_, index) => index + 1);
    if (rating > 0 && !base.includes(rating)) {
      return [...base, rating].sort((a, b) => a - b);
    }
    return base;
  }, [rating]);

  const playTrailer = () => {
    if (!trailer) return;
    window.dispatchEvent(
      new CustomEvent("movies-zone:play-video", { detail: trailer })
    );
  };

  return (
    <div className="mt-7 flex flex-wrap items-center gap-3">
      {trailer && (
        <button
          type="button"
          onClick={playTrailer}
          className="inline-flex min-h-[48px] items-center gap-2 bg-[#F4442E] px-6 text-sm font-bold text-white transition duration-200 ease-out hover:-translate-y-0.5 hover:bg-white hover:text-[#04152d] active:translate-y-0 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4442E]"
        >
          <BsFillPlayFill size={19} aria-hidden="true" />
          Watch trailer
        </button>
      )}
      <Link
        href={`/images/${id}${isTv ? "?type=tv" : ""}`}
        className="inline-flex min-h-[48px] items-center gap-2 border border-white/30 px-6 text-sm font-semibold text-white transition duration-200 ease-out hover:-translate-y-0.5 hover:border-[#51E5FF] hover:text-[#51E5FF] active:translate-y-0 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        More images
        <AiOutlineArrowRight size={16} aria-hidden="true" />
      </Link>
      <button
        type="button"
        onClick={() => toggleFavorite(id)}
        aria-label={saved ? "Remove from favorites" : "Add to favorites"}
        aria-pressed={saved}
        className={`inline-flex min-h-[48px] items-center gap-2 border px-5 text-sm font-semibold transition duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#51E5FF] ${
          saved
            ? "border-[#F4442E] text-[#F4442E]"
            : "border-white/30 text-white hover:border-[#F4442E] hover:text-[#F4442E]"
        }`}
      >
        {saved ? (
          <MdFavorite size={18} aria-hidden="true" />
        ) : (
          <MdOutlineFavorite size={18} aria-hidden="true" />
        )}
        {saved ? "Saved" : "Favorite"}
      </button>
      <button
        type="button"
        onClick={toggleWatchlist}
        aria-label={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
        aria-pressed={inWatchlist}
        className={`inline-flex min-h-[48px] items-center gap-2 border px-5 text-sm font-semibold transition duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#51E5FF] ${
          inWatchlist
            ? "border-[#51E5FF] text-[#51E5FF]"
            : "border-white/30 text-white hover:border-[#51E5FF] hover:text-[#51E5FF]"
        }`}
      >
        <AiOutlineClockCircle size={18} aria-hidden="true" />
        {inWatchlist ? "In watchlist" : "Watchlist"}
      </button>
      <div className="inline-flex min-h-[48px] items-center gap-2 border border-white/30 px-4 text-sm font-semibold text-white transition duration-200 ease-out hover:-translate-y-0.5 hover:border-[#51E5FF] focus-within:border-[#51E5FF]">
        <AiFillStar
          size={16}
          aria-hidden="true"
          className="text-[#51E5FF]"
        />
        <select
          value={rating || ""}
          onChange={(event) => setRating(event.target.value)}
          disabled={isRating}
          aria-label={isTv ? "Rate this TV show" : "Rate this movie"}
          className="cursor-pointer bg-transparent text-sm font-semibold text-white outline-none disabled:cursor-wait disabled:opacity-60 [&>option]:bg-[#04152d] [&>option]:text-white"
        >
          <option value="">Rate</option>
          {ratingOptions.map((value) => (
            <option key={value} value={value}>
              {value} / 10
            </option>
          ))}
        </select>
        {rating > 0 && (
          <button
            type="button"
            onClick={() => setRating(0)}
            className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 transition-colors hover:text-[#F4442E]"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default Actions;
