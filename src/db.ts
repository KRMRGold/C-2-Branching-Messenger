import Dexie, { type Table } from 'dexie';

export interface Conversation {
  id: string;
  title: string;
  description?: string;
  tags?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Branch {
  id: string;
  conversationId: string;
  parentBranchId: string | null;
  startMessageId: string | null;
  title: string;
  description?: string;
  tags?: string[];
  createdAt: number;
  nextSequence: number;
}

export interface BranchDetails {
  title: string;
  description: string;
  tags: string[];
}

export type ConversationDetails = BranchDetails;

export interface Message {
  id: string;
  conversationId: string;
  branchId: string;
  authorId: 'you' | 'mara';
  authorName: string;
  body: string;
  createdAt: number;
  sequence: number;
}

class MessengerDatabase extends Dexie {
  conversations!: Table<Conversation, string>;
  branches!: Table<Branch, string>;
  messages!: Table<Message, string>;

  constructor() {
    super('redthread-messenger');
    this.version(1).stores({
      conversations: 'id, updatedAt',
      branches: 'id, conversationId, parentBranchId, startMessageId, createdAt',
      messages: 'id, conversationId, branchId, createdAt, sequence',
    });
  }
}

export const db = new MessengerDatabase();
const makeId = () => crypto.randomUUID();

let demoInitialization: Promise<void> | null = null;

export function ensureDemoConversation(): Promise<void> {
  if (!demoInitialization) demoInitialization = initializeDemoConversation();
  return demoInitialization;
}

async function initializeDemoConversation(): Promise<void> {
  if (await db.conversations.count()) return;

  const now = Date.now();
  const conversationId = makeId();
  const branchId = makeId();
  await db.transaction('rw', db.conversations, db.branches, db.messages, async () => {
    await db.conversations.add({ id: conversationId, title: 'After Hours', createdAt: now - 240_000, updatedAt: now });
    await db.branches.add({
      id: branchId,
      conversationId,
      parentBranchId: null,
      startMessageId: null,
      title: 'Main path',
      createdAt: now - 240_000,
      nextSequence: 5,
    });
    await db.messages.bulkAdd([
      {
        id: makeId(), conversationId, branchId, authorId: 'mara', authorName: 'Mara',
        body: 'The studio lights are still on. Someone left the back door open.', createdAt: now - 220_000, sequence: 1,
      },
      {
        id: makeId(), conversationId, branchId, authorId: 'you', authorName: 'You',
        body: 'Then we take the long way around. No need to make a scene.', createdAt: now - 180_000, sequence: 2,
      },
      {
        id: makeId(), conversationId, branchId, authorId: 'mara', authorName: 'Mara',
        body: 'You always say that right before making a scene.', createdAt: now - 130_000, sequence: 3,
      },
      {
        id: makeId(), conversationId, branchId, authorId: 'you', authorName: 'You',
        body: 'Maybe tonight I have a better idea.', createdAt: now - 80_000, sequence: 4,
      },
    ]);
  });
}

export async function readBranchHistory(branchId: string): Promise<Message[]> {
  const visited = new Set<string>();

  const walk = async (id: string): Promise<Message[]> => {
    if (visited.has(id)) throw new Error('This path contains a circular parent link.');
    visited.add(id);

    const branch = await db.branches.get(id);
    if (!branch) throw new Error('This conversation path could not be found.');
    const ownMessages = await db.messages.where('branchId').equals(id).sortBy('sequence');
    if (!branch.parentBranchId || !branch.startMessageId) return ownMessages;

    const parentHistory = await walk(branch.parentBranchId);
    const anchorIndex = parentHistory.findIndex((message) => message.id === branch.startMessageId);
    if (anchorIndex < 0) throw new Error('The starting message for this path is missing.');
    return [...parentHistory.slice(0, anchorIndex + 1), ...ownMessages];
  };

  return walk(branchId);
}

export async function createConversation(): Promise<string> {
  const now = Date.now();
  const conversationId = makeId();
  const branchId = makeId();
  await db.transaction('rw', db.conversations, db.branches, async () => {
    await db.conversations.add({ id: conversationId, title: 'Untitled conversation', createdAt: now, updatedAt: now });
    await db.branches.add({
      id: branchId,
      conversationId,
      parentBranchId: null,
      startMessageId: null,
      title: 'Main path',
      createdAt: now,
      nextSequence: 1,
    });
  });
  return branchId;
}

export async function createBranch(
  parent: Branch,
  anchor: Message,
  details: BranchDetails = { title: 'Untitled path', description: '', tags: [] },
): Promise<string> {
  const id = makeId();
  const now = Date.now();
  await db.transaction('rw', db.branches, db.conversations, async () => {
    await db.branches.add({
      id,
      conversationId: parent.conversationId,
      parentBranchId: parent.id,
      startMessageId: anchor.id,
      ...details,
      createdAt: now,
      nextSequence: 1,
    });
    await db.conversations.update(parent.conversationId, { updatedAt: now });
  });
  return id;
}

export async function updateBranchDetails(id: string, details: BranchDetails): Promise<void> {
  await db.transaction('rw', db.branches, db.conversations, async () => {
    const branch = await db.branches.get(id);
    if (!branch) throw new Error('This conversation path could not be found.');
    await db.branches.put({ ...branch, ...details, tags: [...details.tags] });
    await db.conversations.update(branch.conversationId, { updatedAt: Date.now() });
  });
}

export async function updateConversationDetails(id: string, details: ConversationDetails): Promise<void> {
  const conversation = await db.conversations.get(id);
  if (!conversation) throw new Error('This conversation could not be found.');
  await db.conversations.put({ ...conversation, ...details, tags: [...details.tags], updatedAt: Date.now() });
}
