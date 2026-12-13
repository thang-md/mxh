import { useCallback } from "react";

import SegmentedControl from "../../components/ui/SegmentedControl.jsx";
import ToggleSwitch from "../../components/ui/ToggleSwitch.jsx";
import SettingsSection from "../../components/settings/SettingsSection.jsx";
import SaveIndicator from "../../components/settings/SaveIndicator.jsx";

import { usePreferences } from "../../context/usePreferences.js";
import usePreferenceAutoSave from "../../hooks/usePreferenceAutoSave.js";
import useDocumentTitle from "../../hooks/useDocumentTitle.js";

/**
 * AppearanceSettings — font size, motion and density controls.
 *
 * Every control here is auto-save: the optimistic update happens in
 * `PreferencesContext` (and immediately reflects on `<html>` via the
 * applied classes) while the network round trip is debounced by
 * `usePreferenceAutoSave`. A subtle "Saved" indicator appears next to the
 * affected control on success — toasts are reserved for errors so the
 * page never feels noisy.
 */

const FONT_SIZE_OPTIONS = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
];

export default function AppearanceSettings() {
  useDocumentTitle("Appearance · Settings");

  const { preferences } = usePreferences();
  const { save, savedKey } = usePreferenceAutoSave();

  const onPickFontSize = useCallback(
    (value) => {
      if (value === preferences.fontSize) return;
      save("fontSize", value);
    },
    [preferences.fontSize, save]
  );

  const onToggleReduceMotion = useCallback(
    (checked) => save("reduceMotion", checked),
    [save]
  );

  const onToggleCompactMode = useCallback(
    (checked) => save("compactMode", checked),
    [save]
  );

  return (
    <div className="space-y-6">
      <SettingsSection
        title="Font size"
        description="Text scale across the entire interface. Changes apply instantly."
        action={<SaveIndicator visible={savedKey === "fontSize"} />}
      >
        <div className="flex flex-col gap-4">
          <SegmentedControl
            ariaLabel="Font size"
            options={FONT_SIZE_OPTIONS}
            value={preferences.fontSize}
            onChange={onPickFontSize}
          />
          <p
            aria-live="polite"
            className="rounded-md bg-zinc-50 px-3 py-2 text-sm text-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-200"
          >
            The quick brown fox jumps over the lazy dog.
          </p>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Reduce motion"
        description="Minimizes transitions and animations regardless of system preference."
        action={<SaveIndicator visible={savedKey === "reduceMotion"} />}
      >
        <ToggleSwitch
          checked={preferences.reduceMotion}
          onChange={onToggleReduceMotion}
          label="Reduce motion"
          description="When on, all animations and transitions are reduced to 0.01 ms."
        />
      </SettingsSection>

      <SettingsSection
        title="Compact mode"
        description="Uses tighter spacing for list and feed items."
        action={<SaveIndicator visible={savedKey === "compactMode"} />}
      >
        <ToggleSwitch
          checked={preferences.compactMode}
          onChange={onToggleCompactMode}
          label="Compact view"
          description="Ideal for power users; spacing and padding are reduced."
        />
      </SettingsSection>
    </div>
  );
}
