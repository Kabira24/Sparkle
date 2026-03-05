// ============================================================
// Google Places API Service
// ============================================================
// Uses the Google Places API (New) — Text Search endpoint
// to find top-rated restaurants and activity venues.
//
// API Docs: https://developers.google.com/maps/documentation/places/web-service/text-search
// ============================================================

require("dotenv").config();

const PLACES_API_URL = "https://places.googleapis.com/v1/places:searchText";
const API_KEY = process.env.GOOGLE_PLACES_API_KEY;

// Fields we want from Google (controls cost + response size)
const FIELD_MASK = [
    "places.displayName",
    "places.formattedAddress",
    "places.rating",
    "places.userRatingCount",
    "places.editorialSummary",
    "places.googleMapsUri",
].join(",");

// ============================================================
// Core function: Search Google Places via Text Search
// ============================================================
async function searchPlaces(query, maxResults = 3) {
    // If no API key is set, return empty (will fall back to local data)
    if (!API_KEY) {
        console.warn("⚠️  GOOGLE_PLACES_API_KEY not set — using local data fallback.");
        return [];
    }

    try {
        const response = await fetch(PLACES_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Goog-Api-Key": API_KEY,
                "X-Goog-FieldMask": FIELD_MASK,
            },
            body: JSON.stringify({
                textQuery: query,
                maxResultCount: maxResults,
            }),
        });

        if (!response.ok) {
            const errorBody = await response.text();
            console.error("Google Places API error:", response.status, errorBody);
            return [];
        }

        const data = await response.json();
        const places = data.places || [];

        // Transform Google's response into our clean format
        return places
            .filter((place) => (place.rating || 0) >= 4.5) // Only 4.5+ rated
            .map((place) => ({
                name: place.displayName?.text || "Unknown",
                rating: place.rating || 0,
                reviewCount: place.userRatingCount || 0,
                address: place.formattedAddress || "",
                description: place.editorialSummary?.text || "",
                mapsUrl: place.googleMapsUri || "",
            }));
    } catch (err) {
        console.error("Google Places API fetch error:", err.message);
        return [];
    }
}

// ============================================================
// Search for restaurants by food type in a city
// ============================================================
// Example: searchRestaurants("Mumbai", "Pizza")
//   → "Best Pizza restaurants in Mumbai"
// ============================================================
async function searchRestaurants(city, food) {
    if (!city || !food) return [];
    const query = `Best ${food} restaurants in ${city}`;
    return searchPlaces(query, 3);
}

// ============================================================
// Search for activity venues by activity type in a city
// ============================================================
// Example: searchActivityVenues("Delhi", "Hiking")
//   → "Best Hiking spots and venues in Delhi"
// ============================================================
async function searchActivityVenues(city, activity) {
    if (!city || !activity) return [];
    const query = `Best ${activity} spots and venues in ${city}`;
    return searchPlaces(query, 3);
}

module.exports = { searchPlaces, searchRestaurants, searchActivityVenues };
