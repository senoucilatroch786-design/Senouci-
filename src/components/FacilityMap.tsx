import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Navigation, Phone, Clock, Star, Loader2, MapPin, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageContext";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { LocationStatus } from "./LocationStatus";
import { useLocationTracking } from "@/hooks/useLocationTracking";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface FacilityMapProps {
  onBack: () => void;
}

interface Facility {
  id: string;
  name: string;
  nameAr?: string;
  type: "hospital" | "clinic" | "pharmacy" | "urgent_care";
  address: string;
  addressAr?: string;
  distance: string;
  rating: number;
  phone?: string;
  hours?: string;
  hoursAr?: string;
  lat: number;
  lng: number;
  isOpen?: boolean;
}

const typeColors: Record<Facility["type"], string> = {
  hospital: "bg-destructive",
  clinic: "bg-primary",
  pharmacy: "bg-accent",
  urgent_care: "bg-warning",
};

const typeIconColors: Record<Facility["type"], string> = {
  hospital: "text-destructive-foreground",
  clinic: "text-primary-foreground",
  pharmacy: "text-accent-foreground",
  urgent_care: "text-warning-foreground",
};

// Lazy load the map component
const LeafletMap = lazy(() => import("./LeafletMap"));

export function FacilityMap({ onBack }: FacilityMapProps) {
  const { t, language, isRTL } = useLanguage();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [isLoadingFacilities, setIsLoadingFacilities] = useState(false);
  
  // Use the enhanced location tracking hook
  const { 
    location, 
    error: locationError, 
    isLoading: isLocationLoading, 
    accuracy,
    startTracking, 
    refreshLocation 
  } = useLocationTracking({
    enableHighAccuracy: true,
    continuous: true,
    updateInterval: 10000,
  });

  // Convert location to tuple format for map
  const userLocation: [number, number] | null = location 
    ? [location.lat, location.lng] 
    : null;

  // Fetch nearby facilities from Google Maps API
  const fetchNearbyFacilities = useCallback(async (lat: number, lng: number) => {
    setIsLoadingFacilities(true);
    try {
      const { data, error } = await supabase.functions.invoke("nearby-facilities", {
        body: { lat, lng, radius: 5000 },
      });

      if (error) {
        console.error("Error fetching facilities:", error);
        toast.error(language === "ar" ? "تعذر جلب المرافق القريبة" : "Failed to fetch nearby facilities");
        return;
      }

      if (data?.facilities) {
        setFacilities(data.facilities);
      }
    } catch (err) {
      console.error("Error fetching facilities:", err);
      toast.error(language === "ar" ? "حدث خطأ" : "An error occurred");
    } finally {
      setIsLoadingFacilities(false);
    }
  }, [language]);

  // Fetch facilities when location changes
  useEffect(() => {
    if (location) {
      fetchNearbyFacilities(location.lat, location.lng);
    }
  }, [location, fetchNearbyFacilities]);

  // Start tracking on mount
  useEffect(() => {
    startTracking();
  }, [startTracking]);
  
  // Get nearest facility
  const nearestFacility = facilities.length > 0 ? facilities[0] : null;

  const typeLabels: Record<Facility["type"], string> = {
    hospital: t("hospital"),
    clinic: t("clinic"),
    pharmacy: t("pharmacy"),
    urgent_care: t("urgentCare"),
  };

  const getFacilityName = (facility: Facility) => facility.nameAr && language === "ar" ? facility.nameAr : facility.name;
  const getFacilityAddress = (facility: Facility) => facility.addressAr && language === "ar" ? facility.addressAr : facility.address;
  const getFacilityHours = (facility: Facility) => {
    if (facility.hoursAr && language === "ar") return facility.hoursAr;
    if (facility.hours) return facility.hours;
    if (facility.isOpen !== undefined) {
      return facility.isOpen 
        ? (language === "ar" ? "مفتوح الآن" : "Open now")
        : (language === "ar" ? "مغلق" : "Closed");
    }
    return "";
  };

  const handleRefresh = async () => {
    refreshLocation();
    if (location) {
      await fetchNearbyFacilities(location.lat, location.lng);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col safe-top safe-bottom" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 z-10"
      >
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className={cn("w-5 h-5", isRTL && "rotate-180")} />
        </Button>
        <div className="flex-1">
          <h1 className="font-display font-semibold text-foreground">{t("nearbyFacilities")}</h1>
          <p className="text-xs text-muted-foreground">
            {facilities.length} {t("locationsFound")}
          </p>
        </div>
        <ThemeToggle />
        <LanguageSwitcher />
        <Button variant="outline" size="icon" onClick={handleRefresh} disabled={isLocationLoading || isLoadingFacilities}>
          <RefreshCw className={`w-4 h-4 ${(isLocationLoading || isLoadingFacilities) ? "animate-spin" : ""}`} />
        </Button>
      </motion.header>

      {/* Map Container */}
      <div className="flex-1 relative">
        {(isLocationLoading || isLoadingFacilities) && !userLocation ? (
          <div className="absolute inset-0 flex items-center justify-center bg-secondary">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
              <p className="text-muted-foreground">{t("findingLocation")}</p>
            </div>
          </div>
        ) : userLocation ? (
          <Suspense
            fallback={
              <div className="h-full w-full flex items-center justify-center bg-secondary">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            }
          >
            <LeafletMap
              userLocation={userLocation}
              facilities={facilities}
              onFacilityClick={(f) => setSelectedFacility(facilities.find(fac => fac.id === f.id) || null)}
            />
          </Suspense>
        ) : null}

        {locationError && (
          <div className="absolute top-4 start-4 end-4 bg-warning/10 border border-warning/30 rounded-lg px-4 py-2 text-sm text-warning">
            {locationError}
          </div>
        )}
      </div>

      {/* Facility List */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="bg-card border-t border-border max-h-[45vh] overflow-y-auto"
      >
        <div className="p-4 space-y-3">
          {/* Location Status with Nearest Facility */}
          <LocationStatus
            userLocation={userLocation}
            nearestFacilityName={nearestFacility ? getFacilityName(nearestFacility) : null}
            nearestFacilityDistance={nearestFacility?.distance || null}
            nearestFacilityLat={nearestFacility?.lat}
            nearestFacilityLng={nearestFacility?.lng}
            accuracy={accuracy}
            isLoading={isLocationLoading || isLoadingFacilities}
            error={locationError}
            onRefresh={handleRefresh}
          />
          
          <h2 className="font-semibold text-sm text-muted-foreground">{t("nearbyHealthcare")}</h2>
          
          {isLoadingFacilities && facilities.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : facilities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {language === "ar" ? "لم يتم العثور على مرافق قريبة" : "No nearby facilities found"}
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {facilities.map((facility, index) => (
                <motion.div
                  key={facility.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedFacility(facility)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer active:scale-[0.98] ${
                    selectedFacility?.id === facility.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-primary/30"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg ${typeColors[facility.type]} flex items-center justify-center flex-shrink-0`}>
                      <MapPin className={`w-5 h-5 ${typeIconColors[facility.type]}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm text-foreground truncate">
                          {getFacilityName(facility)}
                        </h3>
                        <span className="text-xs bg-secondary px-2 py-0.5 rounded-full text-muted-foreground flex-shrink-0">
                          {typeLabels[facility.type]}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{getFacilityAddress(facility)}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Navigation className="w-3 h-3" />
                          {facility.distance}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-warning">
                          <Star className="w-3 h-3 fill-current" />
                          {facility.rating}
                        </span>
                        {getFacilityHours(facility) && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {getFacilityHours(facility)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {selectedFacility?.id === facility.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="mt-4 pt-4 border-t border-border flex gap-2"
                    >
                      {facility.phone && (
                        <Button variant="hero" size="sm" className="flex-1 gap-2" asChild>
                          <a href={`tel:${facility.phone}`}>
                            <Phone className="w-4 h-4" />
                            {t("call")}
                          </a>
                        </Button>
                      )}
                      <Button variant="outline" size="sm" className={`${facility.phone ? "flex-1" : "w-full"} gap-2`} asChild>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${facility.lat},${facility.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Navigation className="w-4 h-4" />
                          {t("directions")}
                        </a>
                      </Button>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </motion.div>
    </div>
  );
}
