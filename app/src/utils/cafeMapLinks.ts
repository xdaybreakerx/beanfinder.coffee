import stored from "../data/coffee-roasters-updated-from-place_ids.json";
import { getSavedLocations, type SavedListing } from "./savedLocations";
import { placeMapLink } from "./placeMapLink";

type Listing = { businessId?: string; websiteAliases?: string[]; Name: string; Website: string; State: string; hasCafe: boolean };
type CafeLink = { href: string; placeId?: string; locationId?: string; locality?: string; address?: string };

export function getCafeMapLinks(listing: Listing, locations: SavedListing[] = stored): CafeLink[] {
  if (!listing.hasCafe) return [];
  const seen = new Set<string>();
  const places = getSavedLocations(listing, locations);
  const links = places.flatMap(place => {
    const identity = place.place_id ?? place.locationId;
    if (!identity || (!place.place_id && !place.address) || seen.has(identity) || place.hasCafe === false) return [];
    seen.add(identity);
    const { address, href, locality } = placeMapLink(place, listing.Name);
    return [{ href, placeId: place.place_id, locationId: place.locationId, locality: locality || place.label || place.state, address }];
  });
  if (links.length) return links;
  const region = listing.State.toLowerCase() === "all" ? "" : listing.State;
  const url = new URL("https://www.google.com/maps/search/");
  url.search = new URLSearchParams({ api: "1", query: `${listing.Name} ${region} Australia`.replace(/\s+/g, " ").trim() }).toString();
  return [{ href: url.href }];
}
