import snapshot from '../data/coffee-roasters-updated-from-place_ids.json';
import { getSavedLocations, type SavedListing } from './savedLocations';
import { roundRating } from './ratings';
import { placeMapLink } from './placeMapLink';

type Listing = { businessId?: string; websiteAliases?: string[]; Name: string; Website: string };
export type ListingRating = { placeId?: string; locationId?: string; rating: number | null; locality: string; address?: string; href: string; ratingOnly?: boolean };

// Each score belongs to a location. Rank by the highest rated matched location,
// and expose that location in the UI rather than averaging branch scores.
export function getListingRatings(listing: Listing, saved: SavedListing[] = snapshot): ListingRating[] {
  const seen = new Set<string>();
  return getSavedLocations(listing, saved).flatMap(place => {
    const identity = place.place_id ?? place.locationId;
    if (!identity || seen.has(identity)) return [];
    seen.add(identity);
    const { address, href, locality } = placeMapLink(place, listing.Name);
    const ratingOnly = !place.place_id && !address && Boolean(place.ratingUrl);
    return [{ placeId: place.place_id, locationId: place.locationId, rating: typeof place.rating === 'number' && place.rating > 0 && roundRating(place.rating) !== null ? place.rating : null, locality: locality || place.label || place.state || 'Location', address,
      href: ratingOnly ? place.ratingUrl! : href, ...(ratingOnly ? { ratingOnly: true } : {}),
    }];
  }).sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || a.locality.localeCompare(b.locality) || (a.placeId ?? a.locationId ?? '').localeCompare(b.placeId ?? b.locationId ?? ''));
}
