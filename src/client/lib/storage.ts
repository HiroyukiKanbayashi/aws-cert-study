import type { AnswerMap } from "../../shared/quizTypes";

const ANSWERS_STORAGE_KEY = "aws-cert-study:saa-c03:answers:v1";
const THEME_STORAGE_KEY = "aws-cert-study:theme:v1";

export type ThemePreference = "system" | "light" | "dark";

export function loadAnswers(): AnswerMap {
  try {
    const raw = window.localStorage.getItem(ANSWERS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    return parsed as AnswerMap;
  } catch {
    return {};
  }
}

export function saveAnswers(answers: AnswerMap): void {
  try {
    window.localStorage.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(answers));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function clearAnswers(): void {
  try {
    window.localStorage.removeItem(ANSWERS_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function loadTheme(): ThemePreference {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") {
      return raw;
    }
    return "system";
  } catch {
    return "system";
  }
}

export function saveTheme(theme: ThemePreference): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore
  }
}
