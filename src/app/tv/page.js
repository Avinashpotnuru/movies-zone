import ApiProvider from "@/components/ApiProvider";
import JsonLd from "@/components/JsonLd";
import TvListing from "@/components/TvListing";
import { FavoritesProvider } from "@/hooks/useFavoriteToggle";
import { createMetadata } from "@/config/metadata";
import { absoluteUrl } from "@/config/site";

const DESCRIPTION =
  "Browse popular, top rated, airing today, and currently airing TV series on Movies-Zone.";

export const metadata = createMetadata({
  title: "TV library",
  description: DESCRIPTION,
  path: "/tv",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": absoluteUrl("/tv"),
  name: "Movies-Zone TV library",
  description: DESCRIPTION,
  url: absoluteUrl("/tv"),
};

export default function TvPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <ApiProvider>
        <FavoritesProvider mediaType="tv">
          <TvListing />
        </FavoritesProvider>
      </ApiProvider>
    </>
  );
}
