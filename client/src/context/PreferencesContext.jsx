import { useCallback, useEffect, useMemo } from "react";

import * as userService from "../services/userService.js";
import { useAuth } from "./useAuth.js";
import { PreferencesContext } from "./usePreferences.js";

/**
 * PreferencesContext — derives UI preferences from the authenticated user
 * and persists changes back through the profile endpoint.
 *
 * Design notes:
 *  - Account and display preferences live on the server (`User.preferences`).
 *  - `fontSize`, `reduceMotion` and `compactMode` are mirrored to classes on
 *    `<html>` so consumers never have to thread values through the tree.
 *  - `updatePreference(path, value)` is optimistic: we update the user
 *    object in `AuthContext` first, then PATCH the server. On failure we
 *    roll back so the UI never lies about persisted state.
 */

const FONT_SIZE_CLASSES = ["font-size-sm", "font-size-md", "font-size-lg"];
const FONT_SIZE_TO_CLASS = {
  sm: "font-size-sm",
  md: "font-size-md",
  lg: "font-size-lg",
};

const DEFAULT_PREFERENCES = {
  language: "en",
  fontSize: "md",
  reduceMotion: false,
  compactMode: false,
  privacy: { showEmail: false, privateAccount: false },
  notifications: { likes: true, comments: true, follows: true },
};

// Immutable deep-set by dot-path: 'privacy.showEmail' -> { privacy: { showEmail } }.
const setByPath = (obj, path, value) => {
  const keys = String(path).split(".");
  const next = { ...obj };
  let cursor = next;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    cursor[key] = { ...(cursor[key] || {}) };
    cursor = cursor[key];
  }
  cursor[keys[keys.length - 1]] = value;
  return next;
};

const getByPath = (obj, path) =>
  String(path)
    .split(".")
    .reduce((acc, key) => (acc == null ? acc : acc[key]), obj);

const applyFontSize = (size) => {
  const root = document.documentElement;
  for (const cls of FONT_SIZE_CLASSES) root.classList.remove(cls);
  root.classList.add(FONT_SIZE_TO_CLASS[size] || FONT_SIZE_TO_CLASS.md);
};

const applyReduceMotion = (enabled) => {
  document.documentElement.classList.toggle("motion-reduce-forced", !!enabled);
};

const applyCompactMode = (enabled) => {
  document.documentElement.classList.toggle("compact-mode", !!enabled);
};

export function PreferencesProvider({ children }) {
  const { user, updateUser } = useAuth();

  const preferences = useMemo(
    () => ({
      ...DEFAULT_PREFERENCES,
      ...(user?.preferences || {}),
      privacy: {
        ...DEFAULT_PREFERENCES.privacy,
        ...(user?.preferences?.privacy || {}),
      },
      notifications: {
        ...DEFAULT_PREFERENCES.notifications,
        ...(user?.preferences?.notifications || {}),
      },
    }),
    [user]
  );

  const { fontSize, reduceMotion, compactMode } = preferences;

  useEffect(() => {
    applyFontSize(fontSize);
  }, [fontSize]);

  useEffect(() => {
    applyReduceMotion(reduceMotion);
  }, [reduceMotion]);

  useEffect(() => {
    applyCompactMode(compactMode);
  }, [compactMode]);

  const updatePreference = useCallback(
    async (path, value) => {
      if (!user) return;

      const previous = user.preferences || DEFAULT_PREFERENCES;
      const next = setByPath(previous, path, value);

      updateUser({ preferences: next });

      try {
        const data = await userService.updateProfile({ preferences: next });
        if (data?.user?.preferences) {
          updateUser({ preferences: data.user.preferences });
        }
      } catch (err) {
        updateUser({ preferences: previous });
        throw err;
      }
    },
    [user, updateUser]
  );

  const getPreference = useCallback(
    (path) => getByPath(preferences, path),
    [preferences]
  );

  const value = useMemo(
    () => ({ preferences, updatePreference, getPreference }),
    [preferences, updatePreference, getPreference]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}
