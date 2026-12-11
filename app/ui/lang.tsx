"use client";

import { useSyncExternalStore } from "react";
import { getLang, MESSAGES, subscribeLang } from "../../lib/i18n.ts";
import type { Lang, Messages } from "../../lib/i18n.ts";

/** The language in use; re-renders when the student switches it. English on the server. */
export const useLang = () => useSyncExternalStore(subscribeLang, getLang, () => "en" as Lang);

/** The dictionary for the current language, in a component. */
export const useT = (): Messages => MESSAGES[useLang()];
