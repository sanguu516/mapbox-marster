import { useState } from "react";
import { AIRSPACE_CONFIG } from "../constants/airspace";

export const useAirspaceFilter = () => {
  const [visibility, setVisibility] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    AIRSPACE_CONFIG.forEach((item) => {
      initial[item.id] = true;
    });
    return initial;
  });

  const toggleLayer = (id: string) => {
    setVisibility((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const setAll = (visible: boolean) => {
    const next: Record<string, boolean> = {};
    AIRSPACE_CONFIG.forEach((item) => {
      next[item.id] = visible;
    });
    setVisibility(next);
  };

  return {
    visibility,
    toggleLayer,
    setAll,
  };
};
