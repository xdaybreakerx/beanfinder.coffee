import type { SavedLocation } from "./savedLocations";

export function placeMapLink(place: SavedLocation, listingName: string) {
  const address = typeof place.address === "string" ? place.address : "";
  const url = new URL("https://www.google.com/maps/search/");
  url.search = new URLSearchParams({ api: "1", query: `${place.label ?? listingName}, ${address || "Australia"}`,
    ...(place.place_id ? { query_place_id: place.place_id } : {}) }).toString();
  // Saved and independently reviewed addresses end with the country. Keep
  // their locality/state/postcode text without guessing a suburb.
  const parts = address.split(",").map(part => part.trim()).filter(Boolean);
  const locality = parts.at(-1)?.toLowerCase() === "australia" ? parts.at(-2) : undefined;
  return { address, href: url.href, locality };
}
