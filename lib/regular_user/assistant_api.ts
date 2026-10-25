type CategorizeResult = {
  category: string | null;
  source: "fallback" | "none";
};

const CATEGORY_NO_WATER = "No water";
const CATEGORY_DIRTY_WATER = "Dirty water";
const CATEGORY_WATER_LEAKING = "Water leaking";
const CATEGORY_WATER_CONTAMINATION = "Water contamination";
const CATEGORY_LOW_WATER_PRESSURE = "Low water pressure";
const CATEGORY_SEWER_BACKUP = "Sewer backup";
const CATEGORY_BROKEN_WATER_LINE = "Broken water line";
const CATEGORY_WATER_MAIN_BREAK = "Water main break";
const CATEGORY_WATER_DISCOLORATION = "Water discoloration";
const CATEGORY_BAD_WATER_ODOR = "Bad water odor";
const CATEGORY_WATER_METER_ISSUES = "Water meter issues";
const CATEGORY_FROZEN_WATER_PIPE = "Frozen water pipe";

const normalizeCategoryFromIssueText = (issueText: string): string | null => {
  const lower = issueText.trim().toLowerCase();
  if (!lower) {
    return null;
  }

  if (
    lower.includes("broken water line") ||
    lower.includes("water line break") ||
    lower.includes("pipe break") ||
    lower.includes("burst pipe")
  ) {
    return CATEGORY_BROKEN_WATER_LINE;
  }

  if (
    lower.includes("main break") ||
    lower.includes("water main break") ||
    lower.includes("trunk main")
  ) {
    return CATEGORY_WATER_MAIN_BREAK;
  }

  if (
    lower.includes("brown") ||
    lower.includes("discolored") ||
    lower.includes("yellow water") ||
    lower.includes("turbid") ||
    lower.includes("cloudy water")
  ) {
    return CATEGORY_WATER_DISCOLORATION;
  }

  if (
    lower.includes("bad odor") ||
    lower.includes("smell") ||
    lower.includes("contaminated") ||
    lower.includes("chemical") ||
    lower.includes("tainted")
  ) {
    return CATEGORY_WATER_CONTAMINATION;
  }

  if (
    lower.includes("leak") ||
    lower.includes("flowing") ||
    lower.includes("tulo") ||
    lower.includes("nag-agas")
  ) {
    return CATEGORY_WATER_LEAKING;
  }

  if (
    lower.includes("no water") ||
    lower.includes("walay tubig") ||
    lower.includes("interruption") ||
    lower.includes("outage")
  ) {
    return CATEGORY_NO_WATER;
  }

  if (
    lower.includes("pressure") ||
    lower.includes("weak flow")
  ) {
    return CATEGORY_LOW_WATER_PRESSURE;
  }

  if (
    lower.includes("sewer") ||
    lower.includes("sewage") ||
    lower.includes("sanitary sewer")
  ) {
    return CATEGORY_SEWER_BACKUP;
  }

  if (
    lower.includes("meter") ||
    lower.includes("water meter") ||
    lower.includes("meter reading")
  ) {
    return CATEGORY_WATER_METER_ISSUES;
  }

  if (
    lower.includes("frozen") ||
    lower.includes("freeze") ||
    lower.includes("ice")
  ) {
    return CATEGORY_FROZEN_WATER_PIPE;
  }

  return null;
};

const getLocalAssistantAnswer = (question: string): string => {
  const lower = question.toLowerCase();

  if (lower.includes("report") || lower.includes("submit")) {
    return "To submit a report, open Report a Water Problem, fill category and issue details, add location/GPS, then tap Submit.";
  }

  if (lower.includes("gps") || lower.includes("location")) {
    return "Use the GPS button in report creation, then confirm your map pin to set your location.";
  }

  if (lower.includes("photo") || lower.includes("image") || lower.includes("attach")) {
    return "You can attach up to 2 images per report. Pick clear photos of the issue for faster validation.";
  }

  if (lower.includes("status") || lower.includes("pending") || lower.includes("approved")) {
    return "Open View Reports or Reports List to check your current report status.";
  }

  if (lower.includes("category") || lower.includes("no water") || lower.includes("dirty") || lower.includes("leak")) {
    return 'Categories are: "No water", "Dirty water", "Water leaking", "Water contamination", "Low water pressure", "Sewer backup", "Broken water line", "Water main break", "Water discoloration", "Bad water odor", "Water meter issues", and "Frozen water pipe". Choose the one that best matches the issue.';
  }

  return "Assistant is running in local mode (no external AI). Ask about report steps, GPS, attachments, status, or categories.";
};

export async function askAssistantQuestion(question: string): Promise<string> {
  const trimmed = question.trim();
  if (!trimmed) {
    throw new Error("Question is empty.");
  }

  return getLocalAssistantAnswer(trimmed);
}

export async function autoCategorizeIssue(issueText: string): Promise<CategorizeResult> {
  const trimmed = issueText.trim();
  if (!trimmed) {
    return { category: null, source: "none" };
  }

  const fallbackCategory = normalizeCategoryFromIssueText(trimmed);
  if (fallbackCategory) {
    return { category: fallbackCategory, source: "fallback" };
  }

  return { category: null, source: "none" };
}
