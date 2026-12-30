import Link from "next/link";
import { toggleShortlistArtist } from "@/app/actions";
import { talentTitles } from "@/lib/talent-search";
import type { ArtistProfile } from "@/lib/types";
import { ArtistPhoto, publicPhoto } from "./art";
import { Icon } from "./icons";

export function SaveArtistButton({ artist, saved, className = "" }: { artist: ArtistProfile; saved: boolean; className?: string }) {
  return (
    <form action={toggleShortlistArtist} className={className}>
      <input type="hidden" name="artistId" value={artist.id} />
      <button aria-pressed={saved} aria-label={`Save ${artist.displayName}`} className={`flex h-11 w-11 items-center justify-center ${saved ? "text-heart" : "text-white"} drop-shadow-[0_1px_3px_rgb(13_13_58/0.6)]`}>
        <Icon name="heart" fill={saved} />
      </button>
    </form>
  );
}

/** Portrait card with a save heart. `meta` is the line under the name. */
export function ArtistCard({ artist, saved, meta, href, className = "" }: { artist: ArtistProfile; saved: boolean; meta?: React.ReactNode; href?: string; className?: string }) {
  return (
    <article className={`relative overflow-hidden rounded-2xl border border-line bg-card shadow-card ${className}`}>
      <Link href={href ?? `/studio/artists/${artist.id}`} className="block">
        <ArtistPhoto artist={artist} url={publicPhoto(artist)} className="block aspect-square w-full" />
        <div className="p-3">
          <h3 className="truncate text-[15px] font-semibold">{artist.displayName}</h3>
          <div className="truncate text-sm text-muted">{meta ?? talentTitles(artist).join(" • ")}</div>
        </div>
      </Link>
      <SaveArtistButton artist={artist} saved={saved} className="absolute right-0 top-0" />
    </article>
  );
}
