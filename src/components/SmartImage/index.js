"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const Spinner = () => (
  <svg
    className="h-6 w-6 animate-spin text-[#51E5FF]"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle
      cx="12"
      cy="12"
      r="9"
      stroke="currentColor"
      strokeOpacity="0.25"
      strokeWidth="2"
    />
    <path
      d="M21 12a9 9 0 0 0-9-9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const Corner = ({ className }) => (
  <span
    className={`absolute h-3.5 w-3.5 border-[#51E5FF]/50 ${className}`}
    aria-hidden="true"
  />
);

const LoadingOverlay = ({ compact, label, status }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[#071c35] transition-opacity duration-500 ${
      status === "loaded" ? "opacity-0" : "opacity-100"
    }`}
  >
    {status === "error" ? (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-3 text-center">
        <span className="flex h-9 w-9 items-center justify-center border border-white/15 text-slate-500">
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="1" />
            <path d="m4 17 5-5 4 4 3-3 4 4" />
            <circle cx="9" cy="9" r="1.4" />
          </svg>
        </span>
        {!compact && (
          <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-slate-500">
            Frame unavailable
          </span>
        )}
      </div>
    ) : (
      <>
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(81,229,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(81,229,255,0.35) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="frame-shimmer absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-[#51E5FF]/15 to-transparent" />

        {!compact && (
          <>
            <Corner className="left-3 top-3 border-l border-t" />
            <Corner className="right-3 top-3 border-r border-t" />
            <Corner className="bottom-3 left-3 border-b border-l" />
            <Corner className="bottom-3 right-3 border-b border-r" />
          </>
        )}

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center border border-[#51E5FF]/25 bg-[#04152d]/60">
            <Spinner />
          </span>
          {!compact && (
            <span className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#51E5FF]/80">
              {label}
            </span>
          )}
        </div>

        {!compact && (
          <div className="absolute inset-x-5 bottom-4 h-px overflow-hidden bg-white/10">
            <span className="frame-progress block h-full w-1/3 bg-gradient-to-r from-[#51E5FF] to-[#F4442E]" />
          </div>
        )}
      </>
    )}
  </div>
);

const SmartImage = ({
  src,
  alt = "",
  fill = false,
  sizes,
  priority = false,
  className = "",
  wrapperClassName = "",
  compact = false,
  label = "Loading frame",
  onLoad,
  onError,
  ...rest
}) => {
  const [status, setStatus] = useState("loading");
  const imageRef = useRef(null);

  useEffect(() => {
    const node = imageRef.current;
    if (!node) return;

    if (node.complete) {
      setStatus(node.naturalWidth > 0 ? "loaded" : "error");
    } else {
      setStatus("loading");
    }
  }, [src]);

  return (
    <div
      className={`${
        fill ? "absolute inset-0" : "relative inline-block max-w-full"
      } ${wrapperClassName}`}
    >
      <Image
        ref={imageRef}
        src={src}
        alt={alt}
        fill={fill}
        sizes={sizes}
        priority={priority}
        className={className}
        onLoad={(event) => {
          setStatus("loaded");
          onLoad?.(event);
        }}
        onError={(event) => {
          setStatus("error");
          onError?.(event);
        }}
        {...rest}
      />
      <LoadingOverlay compact={compact} label={label} status={status} />
    </div>
  );
};

export default SmartImage;
