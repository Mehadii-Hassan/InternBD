"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface CookiePreferences {
  necessary: boolean;
  analytics: boolean;
  advertising: boolean;
}

const DEFAULT_PREFERENCES: CookiePreferences = {
  necessary: true,
  analytics: false,
  advertising: false,
};

export function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>(DEFAULT_PREFERENCES);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("cookie-consent");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPreferences({ ...DEFAULT_PREFERENCES, ...parsed });
      } catch {
        // Ignore invalid JSON
      }
    } else {
      setShowBanner(true);
    }
  }, []);

  function acceptAll() {
    const newPrefs: CookiePreferences = {
      necessary: true,
      analytics: true,
      advertising: true,
    };
    setPreferences(newPrefs);
    localStorage.setItem("cookie-consent", JSON.stringify(newPrefs));
    setShowBanner(false);
    loadAnalyticsAndAds();
  }

  function acceptNecessary() {
    const newPrefs: CookiePreferences = {
      necessary: true,
      analytics: false,
      advertising: false,
    };
    setPreferences(newPrefs);
    localStorage.setItem("cookie-consent", JSON.stringify(newPrefs));
    setShowBanner(false);
  }

  function saveCustom() {
    localStorage.setItem("cookie-consent", JSON.stringify(preferences));
    setShowBanner(false);
    if (preferences.analytics) loadAnalytics();
    if (preferences.advertising) loadAds();
  }

  function togglePreference(key: keyof CookiePreferences) {
    if (key === "necessary") return; // Necessary cannot be toggled
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function loadAnalyticsAndAds() {
    loadAnalytics();
    loadAds();
  }

  function loadAnalytics() {
    if (typeof window !== "undefined" && preferences.analytics) {
      // Google Analytics / other analytics scripts would be loaded here
      // Example: gtag('consent', 'update', { analytics_storage: 'granted' });
    }
  }

  function loadAds() {
    if (typeof window !== "undefined" && preferences.advertising) {
      // AdSense / other ad scripts would be loaded here
      // Example: gtag('consent', 'update', { ad_storage: 'granted' });
    }
  }

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border animate-slide-up" role="dialog" aria-label="Cookie consent">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-xl">🍪</span>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">We value your privacy</h3>
              <p className="text-sm text-muted-foreground">
                We use cookies to enhance your experience, analyze site traffic, and personalize content. 
                By clicking "Accept All", you consent to our use of cookies.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <button
              onClick={acceptAll}
              className={cn(
                "flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-colors",
                "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              Accept All
            </button>
            <button
              onClick={acceptNecessary}
              className={cn(
                "flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-colors",
                "border border-input bg-background hover:bg-secondary"
              )}
            >
              Necessary Only
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className={cn(
                "flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-colors",
                "border border-input bg-background hover:bg-secondary"
              )}
            >
              Customize
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-border animate-fade-in">
            <h4 className="font-medium text-foreground mb-4">Cookie Preferences</h4>
            <div className="space-y-3">
              <label className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-foreground">Necessary Cookies</span>
                  <p className="text-xs text-muted-foreground">Required for the website to function properly. Cannot be disabled.</p>
                </div>
                <input
                  type="checkbox"
                  checked
                  disabled
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
              </label>
              <label className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-foreground">Analytics Cookies</span>
                  <p className="text-xs text-muted-foreground">Help us understand how visitors interact with our website.</p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.analytics}
                  onChange={() => togglePreference("analytics")}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
              </label>
              <label className="flex items-center justify-between">
                <div>
                  <span className="font-medium text-foreground">Advertising Cookies</span>
                  <p className="text-xs text-muted-foreground">Used to deliver personalized advertisements.</p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.advertising}
                  onChange={() => togglePreference("advertising")}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
              </label>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={saveCustom}
                className="px-4 py-2 rounded-lg font-medium text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Save Preferences
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}