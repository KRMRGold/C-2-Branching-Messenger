import { db, type Branch, type Conversation, type Message } from './db';

export const THEME_STORAGE_KEY = 'c2-theme-settings';
export const BACKUP_FORMAT = 'c-2-local-backup';
export const BACKUP_FORMAT_VERSION = 1;

export interface ThemePreferences {
  accent: string;
  youMessage: string;
  maraMessage: string;
}

export interface LocalBackup {
  format: typeof BACKUP_FORMAT;
  formatVersion: typeof BACKUP_FORMAT_VERSION;
  exportedAt: string;
  conversations: Conversation[];
  branches: Branch[];
  messages: Message[];
  theme: ThemePreferences;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isString = (value: unknown): value is string => typeof value === 'string';
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isTags = (value: unknown) => value === undefined || (Array.isArray(value) && value.every(isString));
const isHexColor = (value: unknown): value is string => isString(value) && /^#[0-9a-f]{6}$/i.test(value);

function isConversation(value: unknown): value is Conversation {
  return isRecord(value) && isString(value.id) && isString(value.title)
    && isNumber(value.createdAt) && isNumber(value.updatedAt)
    && (value.description === undefined || isString(value.description)) && isTags(value.tags);
}

function isBranch(value: unknown): value is Branch {
  return isRecord(value) && isString(value.id) && isString(value.conversationId)
    && (value.parentBranchId === null || isString(value.parentBranchId))
    && (value.startMessageId === null || isString(value.startMessageId))
    && isString(value.title) && isNumber(value.createdAt) && isNumber(value.nextSequence)
    && (value.description === undefined || isString(value.description)) && isTags(value.tags);
}

function isMessage(value: unknown): value is Message {
  return isRecord(value) && isString(value.id) && isString(value.conversationId)
    && isString(value.branchId) && (value.authorId === 'you' || value.authorId === 'mara')
    && isString(value.authorName) && isString(value.body) && isNumber(value.createdAt) && isNumber(value.sequence);
}

export async function createLocalBackup(theme: ThemePreferences): Promise<LocalBackup> {
  const [conversations, branches, messages] = await db.transaction('r', db.conversations, db.branches, db.messages, () => Promise.all([
    db.conversations.toArray(),
    db.branches.toArray(),
    db.messages.toArray(),
  ]));
  return {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    conversations,
    branches,
    messages,
    theme,
  };
}

export function downloadLocalBackup(backup: LocalBackup, suffix = ''): void {
  const date = backup.exportedAt.replace(/[:.]/g, '-');
  const label = suffix ? `-${suffix}` : '';
  const file = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `c-2-backup${label}-${date}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseLocalBackup(json: string): LocalBackup {
  let candidate: unknown;
  try {
    candidate = JSON.parse(json);
  } catch {
    throw new Error('This file is not valid JSON.');
  }
  if (!isRecord(candidate) || candidate.format !== BACKUP_FORMAT || candidate.formatVersion !== BACKUP_FORMAT_VERSION) {
    throw new Error('This file is not a supported C-2 backup.');
  }
  if (!Array.isArray(candidate.conversations) || !candidate.conversations.every(isConversation)
    || !Array.isArray(candidate.branches) || !candidate.branches.every(isBranch)
    || !Array.isArray(candidate.messages) || !candidate.messages.every(isMessage)
    || !isString(candidate.exportedAt)) {
    throw new Error('The backup is missing valid conversation data.');
  }
  if (!isRecord(candidate.theme) || !isHexColor(candidate.theme.accent)
    || !isHexColor(candidate.theme.youMessage) || !isHexColor(candidate.theme.maraMessage)) {
    throw new Error('The backup is missing valid theme settings.');
  }

  const conversationIds = new Set(candidate.conversations.map((item) => item.id));
  const branchIds = new Set(candidate.branches.map((item) => item.id));
  const messageIds = new Set(candidate.messages.map((item) => item.id));
  if (conversationIds.size !== candidate.conversations.length || branchIds.size !== candidate.branches.length || messageIds.size !== candidate.messages.length) {
    throw new Error('The backup contains duplicate record IDs.');
  }

  const branchesById = new Map(candidate.branches.map((branch) => [branch.id, branch]));
  const messagesById = new Map(candidate.messages.map((message) => [message.id, message]));
  for (const branch of candidate.branches) {
    if (!conversationIds.has(branch.conversationId)) throw new Error('A path refers to a missing conversation.');
    if (branch.parentBranchId) {
      const parent = branchesById.get(branch.parentBranchId);
      if (!parent || parent.conversationId !== branch.conversationId) throw new Error('A path refers to a missing parent path.');
    }
    if (branch.startMessageId) {
      const anchor = messagesById.get(branch.startMessageId);
      if (!anchor || anchor.conversationId !== branch.conversationId) throw new Error('A path refers to a missing starting message.');
    }
    const seen = new Set<string>([branch.id]);
    let ancestorId = branch.parentBranchId;
    while (ancestorId) {
      if (seen.has(ancestorId)) throw new Error('The backup contains a circular path relationship.');
      seen.add(ancestorId);
      ancestorId = branchesById.get(ancestorId)?.parentBranchId ?? null;
    }
  }
  for (const message of candidate.messages) {
    const branch = branchesById.get(message.branchId);
    if (!branch || branch.conversationId !== message.conversationId) throw new Error('A message refers to a missing path.');
  }

  return candidate as unknown as LocalBackup;
}

export async function replaceLocalData(backup: LocalBackup): Promise<void> {
  await db.transaction('rw', db.conversations, db.branches, db.messages, async () => {
    await db.messages.clear();
    await db.branches.clear();
    await db.conversations.clear();
    if (backup.conversations.length) await db.conversations.bulkAdd(backup.conversations);
    if (backup.branches.length) await db.branches.bulkAdd(backup.branches);
    if (backup.messages.length) await db.messages.bulkAdd(backup.messages);
  });
}
