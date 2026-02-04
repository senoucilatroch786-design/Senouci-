import { useState, useEffect, useCallback, useRef } from "react";

interface Location {
  lat: number;
  lng: number;
  accuracy?: number;
  timestamp?: number;
  address?: string;
}

interface UseLocationTrackingOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  continuous?: boolean;
  updateInterval?: number;
}

interface UseLocationTrackingResult {
  location: Location | null;
  error: string | null;
  isTracking: boolean;
  isLoading: boolean;
  accuracy: "high" | "medium" | "low" | null;
  startTracking: () => void;
  stopTracking: () => void;
  refreshLocation: () => Promise<void>;
}

const DEFAULT_OPTIONS: UseLocationTrackingOptions = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 0,
  continuous: true,
  updateInterval: 5000,
};

function getAccuracyLevel(accuracy: number | undefined): "high" | "medium" | "low" | null {
  if (accuracy === undefined) return null;
  if (accuracy <= 20) return "high";
  if (accuracy <= 100) return "medium";
  return "low";
}

export function useLocationTracking(
  options: UseLocationTrackingOptions = {}
): UseLocationTrackingResult {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  const [location, setLocation] = useState<Location | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  const handleSuccess = useCallback((position: GeolocationPosition) => {
    if (!isMountedRef.current) return;
    
    const newLocation: Location = {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy,
      timestamp: position.timestamp,
    };
    
    setLocation(newLocation);
    setError(null);
    setIsLoading(false);
  }, []);

  const handleError = useCallback((err: GeolocationPositionError) => {
    if (!isMountedRef.current) return;
    
    let errorMessage: string;
    switch (err.code) {
      case err.PERMISSION_DENIED:
        errorMessage = "Location permission denied. Please enable location access in your browser settings.";
        break;
      case err.POSITION_UNAVAILABLE:
        errorMessage = "Location unavailable. Please check your GPS/location settings.";
        break;
      case err.TIMEOUT:
        errorMessage = "Location request timed out. Trying again...";
        break;
      default:
        errorMessage = "Unable to determine your location.";
    }
    setError(errorMessage);
    setIsLoading(false);
  }, []);

  const getPosition = useCallback((): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported"));
        return;
      }
      
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: opts.enableHighAccuracy,
        timeout: opts.timeout,
        maximumAge: opts.maximumAge,
      });
    });
  }, [opts.enableHighAccuracy, opts.timeout, opts.maximumAge]);

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    setIsTracking(true);
    setIsLoading(true);
    setError(null);

    // Get initial position with high accuracy
    navigator.geolocation.getCurrentPosition(
      (position) => {
        handleSuccess(position);
        
        // Start watching for changes
        if (opts.continuous && isMountedRef.current) {
          watchIdRef.current = navigator.geolocation.watchPosition(
            handleSuccess,
            handleError,
            {
              enableHighAccuracy: opts.enableHighAccuracy,
              timeout: opts.timeout,
              maximumAge: 5000,
            }
          );
        }
      },
      (err) => {
        handleError(err);
        
        // Retry with lower accuracy if high accuracy fails
        if (opts.enableHighAccuracy) {
          navigator.geolocation.getCurrentPosition(
            handleSuccess,
            handleError,
            {
              enableHighAccuracy: false,
              timeout: opts.timeout,
              maximumAge: 30000,
            }
          );
        }
      },
      {
        enableHighAccuracy: opts.enableHighAccuracy,
        timeout: opts.timeout,
        maximumAge: opts.maximumAge,
      }
    );

    // Periodic refresh for better accuracy
    if (opts.continuous && opts.updateInterval) {
      intervalRef.current = setInterval(async () => {
        if (!isMountedRef.current) return;
        try {
          const position = await getPosition();
          handleSuccess(position);
        } catch {
          // Silent fail for periodic updates
        }
      }, opts.updateInterval);
    }
  }, [handleSuccess, handleError, getPosition, opts]);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsTracking(false);
  }, []);

  const refreshLocation = useCallback(async (): Promise<void> => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported");
      throw new Error("Geolocation not supported");
    }

    setIsLoading(true);
    setError(null);

    try {
      const position = await getPosition();
      handleSuccess(position);
    } catch (err) {
      if (err instanceof GeolocationPositionError) {
        handleError(err);
      } else {
        setError("Failed to get location");
        setIsLoading(false);
      }
      throw err;
    }
  }, [getPosition, handleSuccess, handleError]);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    location,
    error,
    isTracking,
    isLoading,
    accuracy: getAccuracyLevel(location?.accuracy),
    startTracking,
    stopTracking,
    refreshLocation,
  };
}
