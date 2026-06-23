import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MATCHES } from "../../data/partidos.js";

function generateId() {
  return crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function buildInitialResults() {
  const map = {};
  for (const m of MATCHES) {
    map[m.id] = { ...m };
  }
  return map;
}

const migrateLegacy = () => {
  try {
    const legacyUser = localStorage.getItem("wc2026_user");
    const legacyResults = localStorage.getItem("wc2026_results");
    const legacyTheme = localStorage.getItem("wc2026_theme");
    if (!legacyUser) return null;
    return {
      id: generateId(),
      name: legacyUser,
      theme: legacyTheme || "dark",
      results: legacyResults ? JSON.parse(legacyResults) : buildInitialResults(),
    };
  } catch {
    return null;
  }
};

export const useProfileStore = create(
  persist(
    (set) => ({
      profiles: [],
      activeProfileId: null,

      createProfile: (name) => {
        const legacy = migrateLegacy();
        const profile = {
          id: generateId(),
          name,
          theme: legacy?.theme || "dark",
          results: legacy?.results || buildInitialResults(),
        };
        set((state) => {
          const newProfiles = legacy
            ? [...state.profiles.filter((p) => p.id !== legacy.id), profile]
            : [...state.profiles, profile];
          localStorage.removeItem("wc2026_user");
          localStorage.removeItem("wc2026_results");
          localStorage.removeItem("wc2026_theme");
          return { profiles: newProfiles, activeProfileId: profile.id };
        });
      },

      switchProfile: (id) => set({ activeProfileId: id }),

      deleteProfile: (id) => {
        set((state) => ({
          profiles: state.profiles.filter((p) => p.id !== id),
          activeProfileId: state.activeProfileId === id ? null : state.activeProfileId,
        }));
      },

      logout: () => set({ activeProfileId: null }),

      updateResult: (matchId, updatedMatch) => {
        set((state) => {
          const idx = state.profiles.findIndex((p) => p.id === state.activeProfileId);
          if (idx === -1) return state;
          const profile = state.profiles[idx];
          let newResults;
          if (updatedMatch === undefined) {
            newResults = { ...profile.results };
            delete newResults[matchId];
          } else {
            newResults = { ...profile.results, [matchId]: updatedMatch };
          }
          const updated = [...state.profiles];
          updated[idx] = { ...profile, results: newResults };
          return { profiles: updated };
        });
      },

      toggleTheme: () => {
        set((state) => {
          const idx = state.profiles.findIndex((p) => p.id === state.activeProfileId);
          if (idx === -1) return state;
          const profile = state.profiles[idx];
          const next = profile.theme === "dark" ? "light" : "dark";
          const updated = [...state.profiles];
          updated[idx] = { ...profile, theme: next };
          return { profiles: updated };
        });
      },
    }),
    { name: "wc2026_profiles" }
  )
);
