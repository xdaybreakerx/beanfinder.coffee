import { setOptions, importLibrary } from "@googlemaps/js-api-loader";

let googleMapsLoadedPromise;
export const MAPS_CHANNEL = "weekly";
export const MAPS_AUTH_FAILURE_EVENT = "beanfinder:maps-auth-failure";

// Initializes the loader once and waits for all libraries used by the map.
export function loadGoogleMaps(apiKey) {
  if (!googleMapsLoadedPromise) {
    // Authentication can fail after the loader promise has resolved.
    if (typeof window !== "undefined") {
      window.gm_authFailure = () => window.dispatchEvent(new Event(MAPS_AUTH_FAILURE_EVENT));
    }
    setOptions({ key: apiKey, v: MAPS_CHANNEL });
    googleMapsLoadedPromise = Promise.all(
      ["maps", "marker"].map((library) =>
        importLibrary(library)
      )
    );
  }

  return googleMapsLoadedPromise;
}
