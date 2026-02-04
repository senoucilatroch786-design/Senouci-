import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Input validation schema
const FacilitySearchSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  type: z.enum(["hospital", "clinic", "pharmacy", "urgent_care"]).optional().default("hospital"),
  radius: z.number().min(100).max(50000).optional().default(5000)
});

interface PlaceResult {
  place_id: string;
  name: string;
  vicinity: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  rating?: number;
  opening_hours?: {
    open_now?: boolean;
  };
  types?: string[];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse and validate input
    const body = await req.json();
    const validation = FacilitySearchSchema.safeParse(body);
    if (!validation.success) {
      return new Response(JSON.stringify({ 
        error: "Invalid input", 
        details: validation.error.format() 
      }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { lat, lng, type, radius } = validation.data;
    const GOOGLE_MAPS_API_KEY = Deno.env.get("GOOGLE_MAPS_API_KEY");

    if (!GOOGLE_MAPS_API_KEY) {
      throw new Error("GOOGLE_MAPS_API_KEY is not configured");
    }

    // Map facility types to Google Places API types
    const placeTypes: Record<string, string> = {
      hospital: "hospital",
      clinic: "doctor",
      pharmacy: "pharmacy",
      urgent_care: "hospital",
    };

    const googleType = placeTypes[type] || "hospital";

    const url = new URL("https://maps.googleapis.com/maps/api/place/nearbysearch/json");
    url.searchParams.set("location", `${lat},${lng}`);
    url.searchParams.set("radius", radius.toString());
    url.searchParams.set("type", googleType);
    url.searchParams.set("key", GOOGLE_MAPS_API_KEY);

    const response = await fetch(url.toString());
    const data = await response.json();

    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      console.error("Google Places API error:", data.status, data.error_message);
      return new Response(JSON.stringify({ error: data.error_message || "Failed to fetch nearby places" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Transform the results
    const facilities = (data.results || []).map((place: PlaceResult) => {
      // Calculate distance from user location
      const distance = calculateDistance(lat, lng, place.geometry.location.lat, place.geometry.location.lng);

      // Determine facility type based on Google types
      let facilityType: "hospital" | "clinic" | "pharmacy" | "urgent_care" = "clinic";
      if (place.types?.includes("hospital")) {
        facilityType = "hospital";
      } else if (place.types?.includes("pharmacy") || place.types?.includes("drugstore")) {
        facilityType = "pharmacy";
      } else if (place.types?.includes("doctor") || place.types?.includes("health")) {
        facilityType = "clinic";
      }

      return {
        id: place.place_id,
        name: place.name,
        type: facilityType,
        address: place.vicinity || "",
        distance: `${distance.toFixed(1)} km`,
        distanceValue: distance,
        rating: place.rating || 4.0,
        lat: place.geometry.location.lat,
        lng: place.geometry.location.lng,
        isOpen: place.opening_hours?.open_now,
      };
    });

    // Sort by distance
    facilities.sort((a: { distanceValue: number }, b: { distanceValue: number }) => a.distanceValue - b.distanceValue);

    return new Response(JSON.stringify({ facilities: facilities.slice(0, 10) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("nearby-facilities error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// Haversine formula to calculate distance between two coordinates
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}
