"use client";
import Link from "next/link";

import { useState } from "react";

import { AiFillStar, AiOutlineArrowRight } from "react-icons/ai";

import SmartImage from "@/components/SmartImage";
import { useGetTvListQuery } from "@/store/api/restApis";
import { imagePath } from "@/utilities";

import LoadingRing from "../LoadingRing";
import Pagination from "../Pagination";

const TABS = [
  { value: "popular", label: "Popular" },
  { value: "top_rated", label: "Top rated" },
  { value: "airing_today", label: "Airing today" },
  { value: "on_the_air", label: "On the air" },
];

const pad = (value) => String(value ?? 0).padStart(2, "0");
const getYear = (value) => (value ? String(value).slice(0, 4) : "—");
const getRating = (value) => (Number(value) > 0 ? Number(value).toFixed(1) : "—");

const TvCard = ({ show, index }) => {
  const title = show.name?.trim() || "Untitled";
  const href = show.id ? `/tv/${show.id}` : null;
  const Wrapper = href ? Link : "div";
  const wrapperProps = href ? { href } : {};
  const poster = show.poster_path
    ? `${imagePath}${show.poster_path}`
    : "/noimage.png";

  return (
    <div className="group relative border border-white/10 bg-[#0a1b31] transition duration-300 hover:-translate-y-0.5 hover:border-[#51E5FF]/60">
      <Wrapper {...wrapperProps} className="block">
        <div className="relative aspect-[2/3] overflow-hidden bg-[#04152d]">
          <SmartImage
            src={poster}
            alt={title === "Untitled" ? "" : `${title} poster`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
            compact
            label="Loading poster"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#04152d] via-transparent to-transparent opacity-90" />
          <span className="absolute left-3 top-3 border border-white/20 bg-[#04152d]/85 px-1.5 py-0.5 text-[9px] font-bold tracking-[0.16em] text-[#51E5FF] tabular-nums">
            {pad(index + 1)}
          </span>
        </div>
        <div className="p-3">
          <h3 className="line-clamp-2 min-h-[40px] text-sm font-bold leading-snug text-white transition-colors group-hover:text-[#51E5FF]">
            {title}
          </h3>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-500 tabular-nums">
              {getYear(show.first_air_date)}
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-[#51E5FF] tabular-nums">
              <AiFillStar size={12} aria-hidden="true" />
              {getRating(show.vote_average)}
            </span>
          </div>
        </div>
      </Wrapper>
    </div>
  );
};

const TvListing = () => {
  const [tab, setTab] = useState("popular");
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError, refetch } = useGetTvListQuery({
    tab,
    page,
  });

  const shows = data?.results ?? [];
  const totalPages = data?.total_pages ?? 1;
  const totalResults = data?.total_results ?? shows.length;

  const selectTab = (value) => {
    setTab(value);
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="bg-[#04152d] text-white">
      <section className="border-b border-white/10 bg-[#061a31]">
        <div className="mx-auto max-w-[1400px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-white transition-colors hover:text-[#51E5FF]"
            >
              Home
            </Link>
            <span className="text-white/20">/</span>
            <span className="text-[#51E5FF]">TV</span>
          </div>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#51E5FF]">
                Library / Television
              </p>
              <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                The TV index.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-400">
                Browse what is popular, top rated, airing today, or currently on
                the air. Open any series for cast, trailers, artwork, and more.
              </p>
            </div>

            <div className="border border-white/10 bg-[#04152d] px-5 py-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#51E5FF]">
                In this list
              </p>
              <p className="mt-2 text-3xl font-extrabold tabular-nums">
                {Number(totalResults || 0).toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isFetching ? "Updating…" : "TMDB series"}
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="TV lists"
            className="mt-8 inline-flex flex-wrap border border-white/15"
          >
            {TABS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={tab === option.value}
                onClick={() => selectTab(option.value)}
                className={`min-h-[42px] px-4 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors sm:px-5 ${
                  tab === option.value
                    ? "bg-[#51E5FF] text-[#04152d]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-white/10 py-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            {TABS.find((option) => option.value === tab)?.label ?? "Popular"}
          </p>
          <p aria-live="polite" className="text-xs text-slate-500 tabular-nums">
            {isFetching ? "Updating…" : `${pad(shows.length)} shown`}
          </p>
        </div>

        {isLoading ? (
          <LoadingRing label="tv-loading" />
        ) : isError ? (
          <div className="mx-auto mt-10 max-w-2xl border border-white/10 bg-[#0a1b31] px-6 py-12 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#51E5FF]">
              Connection issue
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white">
              TV list unavailable
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              The TV list did not respond. Check the connection and try again.
            </p>
            <button
              type="button"
              onClick={refetch}
              className="mt-7 inline-flex min-h-[46px] items-center gap-2 bg-[#51E5FF] px-6 text-sm font-bold text-[#04152d] transition-colors hover:bg-white"
            >
              Try again
            </button>
          </div>
        ) : shows.length ? (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
              {shows.map((show, index) => (
                <TvCard key={show.id} show={show} index={index} />
              ))}
            </div>

            <Pagination
              pages={totalPages}
              current={page}
              onChange={handlePageChange}
            />
          </>
        ) : (
          <div className="mx-auto mt-10 max-w-2xl border border-white/10 bg-[#0a1b31] px-6 py-12 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#51E5FF]">
              Empty shelf
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white">
              No series found
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              This list is empty right now. Try another tab or check back later.
            </p>
            <Link
              href="/movies"
              className="mt-7 inline-flex min-h-[46px] items-center gap-2 bg-[#51E5FF] px-6 text-sm font-bold text-[#04152d] transition-colors hover:bg-white"
            >
              Browse movies
              <AiOutlineArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default TvListing;
