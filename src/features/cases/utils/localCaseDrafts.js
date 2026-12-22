const DRAFTS_KEY = "orthohow.localCaseDrafts.v1";
const ACTIVE_DRAFT_KEY = "orthohow.activeLocalCaseDraft";

function readDrafts() {
  try {
    const drafts = JSON.parse(localStorage.getItem(DRAFTS_KEY) || "[]");
    return Array.isArray(drafts) ? drafts : [];
  } catch {
    return [];
  }
}

export function createLocalDraftId() {
  const randomId = globalThis.crypto?.randomUUID?.();
  return `draft-${randomId || `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`}`;
}

export function listLocalCaseDrafts() {
  return readDrafts().sort((first, second) => String(second.updatedAt).localeCompare(String(first.updatedAt)));
}

export function getLocalCaseDraft(draftId) {
  return readDrafts().find((draft) => draft.draftId === draftId) ?? null;
}

export function saveLocalCaseDraft(draft) {
  if (!draft?.draftId) return false;
  try {
    const drafts = readDrafts();
    const nextDraft = { ...draft, status: "draft", updatedAt: new Date().toISOString() };
    const index = drafts.findIndex((entry) => entry.draftId === draft.draftId);
    if (index < 0) drafts.push(nextDraft);
    else drafts[index] = nextDraft;
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
    localStorage.setItem(ACTIVE_DRAFT_KEY, draft.draftId);
    return true;
  } catch {
    return false;
  }
}

export function createLocalCaseDraft() {
  const now = new Date().toISOString();
  const draft = {
    draftId: createLocalDraftId(),
    patientName: "",
    caseTitle: "",
    chiefComplaint: "",
    medicalHistory: "",
    description: "",
    createdAt: now,
    updatedAt: now,
    status: "draft",
  };
  saveLocalCaseDraft(draft);
  return draft;
}

export function getOrCreateActiveLocalDraft() {
  try {
    const activeId = localStorage.getItem(ACTIVE_DRAFT_KEY);
    const activeDraft = activeId ? getLocalCaseDraft(activeId) : null;
    if (activeDraft) return activeDraft;
  } catch {
    return createLocalCaseDraft();
  }
  return createLocalCaseDraft();
}

export function activateLocalCaseDraft(draftId) {
  try {
    localStorage.setItem(ACTIVE_DRAFT_KEY, draftId);
    return true;
  } catch {
    return false;
  }
}
