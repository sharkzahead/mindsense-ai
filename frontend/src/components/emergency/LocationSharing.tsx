import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import api from "@/services/api/api";

interface LocationSharingProps {
  autoStart?: boolean;
  notifyContactsOnStart?: boolean;
}

interface TrackingStartResponse {
  token: string;
  tracking_url: string;
  expires_at: string;
}

interface TrackingStartRequest {
  notify_contacts: boolean;
}

const LOCATION_UPDATE_INTERVAL = 5000;

export default function LocationSharing({
  autoStart = false,
  notifyContactsOnStart = false,
}: LocationSharingProps) {
  const [isSharing, setIsSharing] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [trackingUrl, setTrackingUrl] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const watchIdRef = useRef<number | null>(null);
  const lastUpdateRef = useRef(0);
  const autoStartedRef = useRef(false);

  // ========================================================
  // STOP GPS WATCHER
  // ========================================================

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(
        watchIdRef.current,
      );

      watchIdRef.current = null;
    }
  }, []);

  // ========================================================
  // SEND LOCATION UPDATE
  // ========================================================

  const sendLocationUpdate = useCallback(
    async (lat: number, lng: number) => {
      try {
        const response = await api.post(
          "/emergency-location/update",
          {
            latitude: lat,
            longitude: lng,
          },
        );

        console.log(
          "Location update successful:",
          response.data,
        );
      } catch (err: any) {
        console.error(
          "Location update failed:",
          err?.response?.data || err,
        );

        const status = err?.response?.status;

        if (status === 404 || status === 410) {
          stopWatching();

          setIsSharing(false);

          setError(
            "Your location-sharing session is no longer active. Please start location sharing again.",
          );

          return;
        }

        const detail =
          err?.response?.data?.detail;

        if (detail) {
          setError(
            typeof detail === "string"
              ? detail
              : "Unable to update your location.",
          );
        }
      }
    },
    [stopWatching],
  );

  // ========================================================
  // START TRACKING AFTER PERMISSION
  // ========================================================

  const startTrackingAfterPermission =
    useCallback(
      async (
        position: GeolocationPosition,
      ) => {
        try {
          stopWatching();

          setStarting(true);
          setError("");

          // --------------------------------------------------
          // CREATE TRACKING SESSION
          // --------------------------------------------------

          const request: TrackingStartRequest = {
            notify_contacts:
              notifyContactsOnStart,
          };

          console.log(
            "Starting emergency tracking...",
            request,
          );

          const startResponse =
            await api.post<TrackingStartResponse>(
              "/emergency-location/start",
              request,
            );

          const data = startResponse.data;

          console.log(
            "Tracking started:",
            data,
          );

          setTrackingUrl(
            data.tracking_url || "",
          );

          setExpiresAt(
            data.expires_at || "",
          );

          // --------------------------------------------------
          // INITIAL LOCATION
          // --------------------------------------------------

          const lat =
            position.coords.latitude;

          const lng =
            position.coords.longitude;

          console.log(
            "Initial GPS location:",
            {
              latitude: lat,
              longitude: lng,
            },
          );

          setLatitude(lat);
          setLongitude(lng);

          // --------------------------------------------------
          // INITIAL UPDATE
          // --------------------------------------------------

          await sendLocationUpdate(
            lat,
            lng,
          );

          lastUpdateRef.current =
            Date.now();

          // --------------------------------------------------
          // CONTINUOUS TRACKING
          // --------------------------------------------------

          const watchId =
            navigator.geolocation.watchPosition(
              async (watchPosition) => {
                const now = Date.now();

                if (
                  now -
                    lastUpdateRef.current <
                  LOCATION_UPDATE_INTERVAL
                ) {
                  return;
                }

                lastUpdateRef.current =
                  now;

                const newLat =
                  watchPosition.coords.latitude;

                const newLng =
                  watchPosition.coords.longitude;

                console.log(
                  "New GPS location:",
                  {
                    latitude: newLat,
                    longitude: newLng,
                  },
                );

                setLatitude(newLat);
                setLongitude(newLng);

                await sendLocationUpdate(
                  newLat,
                  newLng,
                );
              },

              (watchError) => {
                console.error(
                  "GPS tracking error:",
                  watchError,
                );

                setError(
                  "Unable to continuously update your location.",
                );
              },

              {
                enableHighAccuracy: true,
                maximumAge: 5000,
                timeout: 10000,
              },
            );

          watchIdRef.current =
            watchId;

          setIsSharing(true);
        } catch (err: any) {
          console.error(
            "Failed to start emergency tracking:",
            err?.response?.data || err,
          );

          const detail =
            err?.response?.data?.detail;

          if (typeof detail === "string") {
            setError(detail);
          } else {
            setError(
              "Unable to start location sharing.",
            );
          }
        } finally {
          setStarting(false);
        }
      },
      [
        notifyContactsOnStart,
        sendLocationUpdate,
        stopWatching,
      ],
    );

  // ========================================================
  // START SHARING
  // ========================================================

  const startSharing = useCallback(() => {
    if (!navigator.geolocation) {
      setError(
        "Geolocation is not supported by this browser.",
      );

      return;
    }

    if (starting || isSharing) {
      return;
    }

    setError("");
    setStarting(true);

    console.log(
      "Requesting browser location permission...",
    );

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        console.log(
          "Browser location permission granted.",
        );

        await startTrackingAfterPermission(
          position,
        );
      },

      (geoError) => {
        console.error(
          "Location permission error:",
          geoError,
        );

        setStarting(false);

        if (geoError.code === 1) {
          setError(
            "Location permission was denied. Please allow location access in your browser settings.",
          );
        } else if (geoError.code === 2) {
          setError(
            "Your location could not be determined.",
          );
        } else if (geoError.code === 3) {
          setError(
            "Location request timed out. Please try again.",
          );
        } else {
          setError(
            "Unable to access your location.",
          );
        }
      },

      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 10000,
      },
    );
  }, [
    isSharing,
    starting,
    startTrackingAfterPermission,
  ]);

  // ========================================================
  // STOP SHARING
  // ========================================================

  const stopSharing = useCallback(
    async () => {
      try {
        await api.post(
          "/emergency-location/stop",
        );

        console.log(
          "Emergency tracking stopped on server.",
        );
      } catch (err) {
        console.error(
          "Failed to stop server tracking:",
          err,
        );
      }

      stopWatching();

      setIsSharing(false);
      setStarting(false);

      setTrackingUrl("");

      setLatitude(null);
      setLongitude(null);

      setExpiresAt("");
    },
    [stopWatching],
  );

  // ========================================================
  // AUTO START
  // ========================================================

  useEffect(() => {
    if (!autoStart) {
      return;
    }

    if (autoStartedRef.current) {
      return;
    }

    autoStartedRef.current = true;

    startSharing();
  }, [
    autoStart,
    startSharing,
  ]);

  // ========================================================
  // CLEANUP
  // ========================================================

  useEffect(() => {
    return () => {
      stopWatching();
    };
  }, [stopWatching]);

  // ========================================================
  // UI
  // ========================================================

  return (
    <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-5">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-red-200">
          Emergency Location Sharing
        </h3>

        <p className="mt-1 text-sm text-red-100/80">
          MindSense can temporarily share your
          current location through a secure
          tracking page.
        </p>
      </div>

      {/* STARTING */}

      {starting && !isSharing && (
        <div className="mb-4 rounded-lg border border-yellow-500/30 bg-yellow-950/30 p-3">
          <p className="text-sm text-yellow-200">
            Getting your location...
          </p>
        </div>
      )}

      {/* ACTIVE */}

      {isSharing && (
        <div className="space-y-4">
          <div className="rounded-lg border border-green-500/30 bg-green-950/30 p-4">
            <p className="font-medium text-green-300">
              Location sharing is active
            </p>

            <p className="mt-1 text-sm text-green-100/80">
              Your location is being updated
              temporarily.
            </p>

            {latitude !== null &&
              longitude !== null && (
                <div className="mt-3 text-sm text-green-100">
                  <p>
                    Latitude:{" "}
                    {latitude.toFixed(6)}
                  </p>

                  <p>
                    Longitude:{" "}
                    {longitude.toFixed(6)}
                  </p>
                </div>
              )}
          </div>

          {/* TRACKING URL */}

          {trackingUrl && (
            <div className="rounded-lg border border-white/10 bg-black/20 p-4">
              <p className="mb-2 text-sm font-medium text-white">
                Emergency tracking link
              </p>

              <div className="break-all rounded bg-black/30 p-3 text-xs text-white/80">
                {trackingUrl}
              </div>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard
                    .writeText(
                      trackingUrl,
                    )
                    .then(() => {
                      console.log(
                        "Tracking URL copied.",
                      );
                    })
                    .catch((err) => {
                      console.error(
                        "Unable to copy tracking URL:",
                        err,
                      );
                    });
                }}
                className="mt-3 rounded-lg bg-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/20"
              >
                Copy Tracking Link
              </button>
            </div>
          )}

          {/* EXPIRY */}

          {expiresAt && (
            <p className="text-xs text-white/60">
              Tracking expires at:{" "}
              {new Date(
                expiresAt,
              ).toLocaleString()}
            </p>
          )}

          {/* STOP */}

          <button
            type="button"
            onClick={() => {
              void stopSharing();
            }}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Stop Location Sharing
          </button>
        </div>
      )}

      {/* MANUAL START */}

      {!isSharing &&
        !starting &&
        !autoStart && (
          <button
            type="button"
            onClick={startSharing}
            className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Start Location Sharing
          </button>
        )}

      {/* ERROR */}

      {error && (
        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-950/50 p-3">
          <p className="text-sm text-red-200">
            {error}
          </p>
        </div>
      )}

      <p className="mt-4 text-xs text-white/50">
        Location sharing is temporary and
        requires browser location access.
        MindSense does not store a continuous
        location history.
      </p>
    </div>
  );
}