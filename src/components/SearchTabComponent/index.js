import Link from "next/link";

import SmartImage from "@/components/SmartImage";
import { imagePath } from "@/utilities";

const SearchTabComponent = ({
  title,
  name,
  poster_path,
  release_date,
  first_air_date,
  media_type,
  id,
  onSelect,
}) => {
  const isTv = media_type === "tv";
  const displayTitle = title || name || "Untitled";
  const date = release_date || first_air_date;
  const href = `/${isTv ? "tv" : "movies"}/${id}`;

  return (
    <Link
      href={href}
      onClick={onSelect}
      className="group flex items-center gap-3 border-b border-white/10 px-4 py-2.5 transition-colors duration-200 hover:bg-white/5"
    >
      <div className="relative h-14 w-10 shrink-0 overflow-hidden bg-[#04152d]">
        <SmartImage
          src={poster_path ? `${imagePath}${poster_path}` : "/noimage.png"}
          alt=""
          fill
          sizes="40px"
          className="object-cover"
          compact
          label="Loading poster"
        />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-white transition-colors group-hover:text-[#51E5FF]">
          {displayTitle}
        </p>
        <p className="mt-0.5 text-xs text-slate-300 tabular-nums">
          {date?.slice(0, 4) ?? "—"} · {isTv ? "TV" : "Movie"}
        </p>
      </div>
    </Link>
  );
};

export default SearchTabComponent;
