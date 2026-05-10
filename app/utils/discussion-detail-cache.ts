import type { Comment, Discussion } from "~/types/entities";

const STORAGE_PREFIX = "ik-discussion:v1:";

export interface DiscussionDetailSnapshot {
  version: 1;
  savedAt: number;
  discussionId: string;
  discussion: Discussion;
  comments: Comment[];
  commentsCursor: string;
  commentsHasNext: boolean;
}

export function discussionDetailStorageKey(discussionId: string): string {
  return STORAGE_PREFIX + encodeURIComponent(discussionId);
}

function isDiscussionRecord(v: unknown): v is Discussion {
  return (
    !!v &&
    typeof v === "object" &&
    typeof (v as Discussion).id === "string" &&
    (v as Discussion).id.length > 0
  );
}

export function readDiscussionDetailSnapshot(discussionId: string): DiscussionDetailSnapshot | null {
  if (!import.meta.client || !discussionId) return null;
  try {
    const raw = sessionStorage.getItem(discussionDetailStorageKey(discussionId));
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<DiscussionDetailSnapshot>;
    if (data.version !== 1 || typeof data.savedAt !== "number") return null;
    if (typeof data.discussionId !== "string" || data.discussionId !== discussionId) return null;
    if (!isDiscussionRecord(data.discussion) || data.discussion.id !== discussionId) return null;
    if (!Array.isArray(data.comments)) return null;
    if (typeof data.commentsCursor !== "string") return null;
    if (typeof data.commentsHasNext !== "boolean") return null;
    return data as DiscussionDetailSnapshot;
  } catch {
    return null;
  }
}

export function writeDiscussionDetailSnapshot(payload: {
  discussionId: string;
  discussion: Discussion;
  comments: Comment[];
  commentsCursor: string;
  commentsHasNext: boolean;
}): void {
  if (!import.meta.client || !payload.discussionId) return;
  const snapshot: DiscussionDetailSnapshot = {
    version: 1,
    savedAt: Date.now(),
    discussionId: payload.discussionId,
    discussion: payload.discussion,
    comments: payload.comments,
    commentsCursor: payload.commentsCursor,
    commentsHasNext: payload.commentsHasNext,
  };
  try {
    sessionStorage.setItem(
      discussionDetailStorageKey(payload.discussionId),
      JSON.stringify(snapshot),
    );
  } catch {
    // QuotaExceededError or private mode — ignore
  }
}

export function clearDiscussionDetailSnapshot(discussionId: string): void {
  if (!import.meta.client || !discussionId) return;
  try {
    sessionStorage.removeItem(discussionDetailStorageKey(discussionId));
  } catch {
    // ignore
  }
}
