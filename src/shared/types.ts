export type FeedbackCategory = "feature" | "bug" | "other";

export interface FeedbackRequest {
  category: FeedbackCategory;
  title: string;
  description: string;
  turnstileToken: string;
  appVersion?: string;
}

export interface FeedbackResponse {
  ok: boolean;
  issueUrl?: string;
  dryRun?: boolean;
  error?: string;
}

export interface AppConfigResponse {
  appName: string;
  appVersion: string;
  maintenanceMode: boolean;
  feedbackEnabled: boolean;
  turnstileSiteKey: string;
}

export interface ChangelogEntry {
  version: string;
  date: string;
  changes: {
    type: "added" | "changed" | "fixed";
    text: string;
  }[];
}
