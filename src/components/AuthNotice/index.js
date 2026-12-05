"use client";

import { useEffect, useState } from "react";

import { AiOutlineClose, AiOutlineWarning } from "react-icons/ai";

const isAuthError = () => {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("auth") === "error";
};

const AuthNotice = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isAuthError()) setVisible(true);
  }, []);

  const dismiss = () => {
    setVisible(false);

    if (typeof window === "undefined") return;

    const url = new URL(window.location.href);
    url.searchParams.delete("auth");
    window.history.replaceState(
      {},
      "",
      `${url.pathname}${url.search}${url.hash}`
    );
  };

  if (!visible) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-3 bottom-4 z-[60] mx-auto flex max-w-md items-start gap-3 border border-[#F4442E]/50 bg-[#0a1b31] p-4 text-sm text-slate-200 shadow-2xl sm:inset-x-auto sm:right-6"
    >
      <AiOutlineWarning
        size={20}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-[#F4442E]"
      />
      <div className="min-w-0 flex-1">
        <p className="font-bold text-white">Sign-in didn’t complete</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          TMDB could not finish the login. Please try again.
        </p>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss sign-in message"
        className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center text-slate-400 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#51E5FF]"
      >
        <AiOutlineClose size={16} aria-hidden="true" />
      </button>
    </div>
  );
};

export default AuthNotice;
