import { useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type FormEvent } from 'react';
import {
  createBranch,
  createConversation,
  db,
  ensureDemoConversation,
  readBranchHistory,
  updateBranchDetails,
  updateConversationDetails,
  type BranchDetails,
  type Branch,
  type Conversation,
  type Message,
} from './db';
import { createLocalBackup, downloadLocalBackup, parseLocalBackup, replaceLocalData, THEME_STORAGE_KEY } from './backup';
import './styles.css';

const timeLabel = (timestamp: number) => new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const excerpt = (text: string, limit = 58) => text.length > limit ? `${text.slice(0, limit).trim()}…` : text;
const suggestedTitle = (text: string) => text.trim().split(/\s+/).slice(0, 5).join(' ');
const parseBranchTags = (value: string) => [...new Set(value.split(',').map((tag) => tag.trim().replace(/^#/, '').slice(0, 24)).filter(Boolean))].slice(0, 5);
const defaultTheme = { accent: '#ed1835', youMessage: '#ed1835', maraMessage: '#f4f0e9' };
type ThemeSettings = typeof defaultTheme;
const isHexColor = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

function loadThemeSettings(): ThemeSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) ?? '{}') as Partial<ThemeSettings>;
    return {
      accent: isHexColor(saved.accent) ? saved.accent : defaultTheme.accent,
      youMessage: isHexColor(saved.youMessage) ? saved.youMessage : defaultTheme.youMessage,
      maraMessage: isHexColor(saved.maraMessage) ? saved.maraMessage : defaultTheme.maraMessage,
    };
  } catch {
    return defaultTheme;
  }
}

function readableTextColor(hex: string) {
  const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const luminance = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
    .reduce((total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index], 0);
  return luminance > 0.42 ? '#171619' : '#ffffff';
}

type DetailsEditorState = {
  item: { type: 'branch'; value: Branch } | { type: 'conversation'; value: Conversation };
  title: string;
  description: string;
  tags: string;
};

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [activeBranch, setActiveBranch] = useState<Branch | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pathsOpen, setPathsOpen] = useState(() => window.matchMedia('(min-width: 1051px)').matches);
  const [sending, setSending] = useState(false);
  const [sendingAs, setSendingAs] = useState<'you' | 'mara'>('you');
  const [detailsEditor, setDetailsEditor] = useState<DetailsEditorState | null>(null);
  const [savingDetails, setSavingDetails] = useState(false);
  const [theme, setTheme] = useState<ThemeSettings>(loadThemeSettings);
  const [themeOpen, setThemeOpen] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const sendingRef = useRef(false);
  const tailRef = useRef<HTMLDivElement>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
    } catch {
      setError('Theme settings could not be saved in this browser.');
    }
  }, [theme]);

  const exportBackup = async (suffix = '') => {
    const backup = await createLocalBackup(theme);
    downloadLocalBackup(backup, suffix);
  };

  const saveBackup = async () => {
    setBackupBusy(true);
    setError('');
    setNotice('');
    try {
      await exportBackup();
      setNotice('Backup downloaded. Keep the JSON file somewhere safe.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The backup could not be created.');
    } finally {
      setBackupBusy(false);
    }
  };

  const restoreBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    setBackupBusy(true);
    setError('');
    setNotice('');
    try {
      const backup = parseLocalBackup(await file.text());
      const recordCount = backup.conversations.length + backup.branches.length + backup.messages.length;
      if (!window.confirm(`Restore ${backup.conversations.length} conversations, ${backup.branches.length} paths, and ${backup.messages.length} messages? This replaces all current local conversations. C-2 will download a safety backup of the current data first.`)) return;

      const current = await createLocalBackup(theme);
      const currentCount = current.conversations.length + current.branches.length + current.messages.length;
      if (currentCount) downloadLocalBackup(current, 'before-restore');
      await replaceLocalData(backup);
      setTheme(backup.theme);
      const rootBranch = backup.branches.filter((branch) => branch.parentBranchId === null).sort((a, b) => a.createdAt - b.createdAt)[0];
      if (rootBranch) await openBranch(rootBranch.id);
      else {
        setActiveBranch(null);
        setBranches([]);
        setMessages([]);
        await refreshConversations();
      }
      setThemeOpen(false);
      setNotice(`Restored ${recordCount} records from backup.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The backup could not be restored.');
    } finally {
      setBackupBusy(false);
    }
  };

  const activeConversation = conversations.find((conversation) => conversation.id === activeBranch?.conversationId);
  const parentBranch = branches.find((branch) => branch.id === activeBranch?.parentBranchId) ?? null;
  const children = useMemo(
    () => branches.filter((branch) => branch.parentBranchId === activeBranch?.id),
    [branches, activeBranch],
  );
  const siblings = useMemo(
    () => branches.filter((branch) => branch.parentBranchId === activeBranch?.parentBranchId && branch.id !== activeBranch?.id),
    [branches, activeBranch],
  );
  const branchByAnchor = useMemo(() => {
    const map = new Map<string, Branch[]>();
    for (const branch of children) {
      if (!branch.startMessageId) continue;
      map.set(branch.startMessageId, [...(map.get(branch.startMessageId) ?? []), branch]);
    }
    return map;
  }, [children]);

  const refreshConversations = async () => {
    const list = await db.conversations.orderBy('updatedAt').reverse().toArray();
    setConversations(list);
  };

  const openBranch = async (id: string) => {
    setError('');
    try {
      const branch = await db.branches.get(id);
      if (!branch) throw new Error('This conversation path could not be found.');
      const [history, allBranches, list] = await Promise.all([
        readBranchHistory(id),
        db.branches.where('conversationId').equals(branch.conversationId).toArray(),
        db.conversations.orderBy('updatedAt').reverse().toArray(),
      ]);
      setActiveBranch(branch);
      setMessages(history);
      setBranches(allBranches);
      setConversations(list);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not open this path.');
    }
  };

  useEffect(() => {
    void (async () => {
      try {
        await ensureDemoConversation();
        await refreshConversations();
        const first = await db.branches.orderBy('createdAt').first();
        if (first) await openBranch(first.id);
      } catch {
        setError('Local storage could not be opened. Try reloading this page.');
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    tailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, activeBranch?.id]);

  const sendMessage = async () => {
    const body = draft.trim();
    if (!body || !activeBranch || sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    setError('');
    const now = Date.now();
    try {
      await db.transaction('rw', db.messages, db.branches, db.conversations, async () => {
        const branch = await db.branches.get(activeBranch.id);
        const conversation = await db.conversations.get(activeBranch.conversationId);
        if (!branch || !conversation) throw new Error('This conversation is no longer available.');
        const sequence = branch.nextSequence;
        await db.messages.add({
          id: crypto.randomUUID(),
          conversationId: activeBranch.conversationId,
          branchId: activeBranch.id,
          authorId: sendingAs,
          authorName: sendingAs === 'you' ? 'You' : 'Mara',
          body,
          createdAt: now,
          sequence,
        });
        await db.branches.update(activeBranch.id, {
          nextSequence: sequence + 1,
          ...(branch.title === 'Untitled path' ? { title: suggestedTitle(body) || 'New path' } : {}),
        });
        await db.conversations.update(activeBranch.conversationId, {
          updatedAt: now,
          ...(conversation.title === 'Untitled conversation' ? { title: excerpt(body, 30) } : {}),
        });
      });
      setDraft('');
      await openBranch(activeBranch.id);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The message could not be saved.');
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };
  const startBranch = async (message: Message) => {
    if (!activeBranch) return;
    setError('');
    try {
      const id = await createBranch(activeBranch, message);
      await openBranch(id);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create this path.');
    }
  };

  const editBranch = (branch: Branch) => {
    setError('');
    setDetailsEditor({
      item: { type: 'branch', value: branch },
      title: branch.title,
      description: branch.description ?? '',
      tags: (branch.tags ?? []).join(', '),
    });
  };

  const editConversation = (conversation: Conversation) => {
    setError('');
    setDetailsEditor({
      item: { type: 'conversation', value: conversation },
      title: conversation.title,
      description: conversation.description ?? '',
      tags: (conversation.tags ?? []).join(', '),
    });
  };

  const saveDetails = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!detailsEditor) return;

    const details: BranchDetails = {
      title: detailsEditor.title.trim(),
      description: detailsEditor.description.trim(),
      tags: parseBranchTags(detailsEditor.tags),
    };
    if (!details.title) return;

    setSavingDetails(true);
    setError('');
    try {
      if (detailsEditor.item.type === 'branch') {
        await updateBranchDetails(detailsEditor.item.value.id, details);
      } else {
        await updateConversationDetails(detailsEditor.item.value.id, details);
      }
      setDetailsEditor(null);
      if (activeBranch) await openBranch(activeBranch.id);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The details could not be saved.');
    } finally {
      setSavingDetails(false);
    }
  };

  const startConversation = async () => {
    const id = await createConversation();
    await refreshConversations();
    await openBranch(id);
  };

  const selectConversation = async (conversation: Conversation) => {
    const root = await db.branches.where('conversationId').equals(conversation.id).filter((branch) => !branch.parentBranchId).first();
    if (root) await openBranch(root.id);
  };

  if (!ready) {
    return <main className="loading-screen"><span className="brand-mark">C-2</span><p>Opening your local conversations…</p></main>;
  }

  return (
    <div className="app-shell" style={{ '--red': theme.accent, '--accent-ink': readableTextColor(theme.accent) } as CSSProperties}>
      <aside className="inbox-rail">
        <div className="brand-lockup">
          <div className="brand-mark" role="img" aria-label="C-2">C-2</div>
        </div>

        <button className="new-chat-button" onClick={() => void startConversation()}>
          <span className="plus-mark">＋</span> NEW CONVERSATION
        </button>

        <div className="rail-label"><span>LOCAL INBOX</span><i /></div>
        <div className="conversation-list">
          {conversations.map((conversation, index) => (
            <div className="conversation-entry" key={conversation.id}>
              <button
                className={`conversation-card ${conversation.id === activeConversation?.id ? 'selected' : ''}`}
                onClick={() => void selectConversation(conversation)}
              >
                <span className={`contact-glyph glyph-${index % 3}`}>{conversation.title.slice(0, 1).toUpperCase()}</span>
                <span className="conversation-copy">
                  <strong>{conversation.title}</strong>
                  <small>{conversation.id === activeConversation?.id ? activeBranch?.title : 'Open conversation'}</small>
                </span>
                <span className="card-arrow">↗</span>
              </button>
              <div className="conversation-entry-details">
                <button type="button" className="conversation-entry-edit" onClick={() => editConversation(conversation)} aria-label={`Edit details for ${conversation.title}`} title="Edit conversation details">✎</button>
                <div className="conversation-entry-meta">
                  {conversation.description && <span className="conversation-entry-summary">{conversation.description}</span>}
                  {(conversation.tags?.length ?? 0) > 0 && <span className="conversation-entry-tags">{conversation.tags?.map((tag) => `#${tag}`).join('  ')}</span>}
                  {!conversation.description && !(conversation.tags?.length ?? 0) && <span className="conversation-entry-empty">Add a summary or tags</span>}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="rail-bottom">
          <div className="local-status"><span className="status-dot" /><span><strong>LOCAL MODE</strong><small>Saved in this browser</small></span></div>
          <div className="profile-chip">
            <span className="profile-avatar">Y</span><span><strong>YOU</strong><small>Conversation explorer</small></span>
            <button type="button" className="profile-menu" aria-label="Theme settings" aria-haspopup="dialog" aria-expanded={themeOpen} onClick={() => setThemeOpen((open) => !open)}>···</button>
            {themeOpen && (
              <section className="theme-popover" role="dialog" aria-label="Theme settings">
                <div className="theme-popover-heading"><strong>THEME SETTINGS</strong><button type="button" aria-label="Close theme settings" onClick={() => setThemeOpen(false)}>×</button></div>
                <label className="theme-color-row"><span><strong>APP ACCENT</strong><small>Buttons, highlights, and red details</small></span><input type="color" value={theme.accent} onChange={(event) => setTheme({ ...theme, accent: event.target.value })} /></label>
                <div className="theme-divider">MESSAGE COLORS</div>
                <label className="theme-color-row"><span><strong>YOU</strong><small>Your message bubbles</small></span><input type="color" value={theme.youMessage} onChange={(event) => setTheme({ ...theme, youMessage: event.target.value })} /></label>
                <label className="theme-color-row"><span><strong>MARA</strong><small>Mara’s message bubbles</small></span><input type="color" value={theme.maraMessage} onChange={(event) => setTheme({ ...theme, maraMessage: event.target.value })} /></label>
                <button type="button" className="theme-reset" onClick={() => setTheme(defaultTheme)}>RESET COLORS</button>
                <div className="theme-divider">LOCAL BACKUP</div>
                <small className="backup-explanation">Readable JSON with conversations, paths, messages, and theme colors. Keep the file somewhere private.</small>
                <button type="button" className="theme-data-action" onClick={() => void saveBackup()} disabled={backupBusy}>{backupBusy ? 'WORKING…' : 'DOWNLOAD BACKUP'}</button>
                <button type="button" className="theme-data-action secondary" onClick={() => restoreInputRef.current?.click()} disabled={backupBusy}>RESTORE FROM BACKUP</button>
                <input ref={restoreInputRef} className="backup-file-input" type="file" accept=".json,application/json" aria-label="Choose a C-2 backup file" onChange={(event) => void restoreBackup(event)} />
              </section>
            )}
          </div>
        </div>
      </aside>

      <main className="conversation-stage">
        <header className="topbar">
          <div className="topbar-context"><span className="eyebrow">CONVERSATION <b>／</b> {String(conversations.findIndex((item) => item.id === activeConversation?.id) + 1).padStart(2, '0')}</span><span className="branch-crumb">{activeBranch?.title ?? 'No path selected'}</span></div>
          <div className="topbar-actions">
            <span className="local-pill"><i /> LOCAL ONLY</span>
            <button className={`path-toggle ${pathsOpen ? 'active' : ''}`} onClick={() => setPathsOpen((open) => !open)} aria-expanded={pathsOpen}>
              <span className="tree-icon">⑂</span><span>PATH MAP</span><b>{branches.length}</b>
            </button>
          </div>
        </header>

        <section className="conversation-heading">
          <div className="heading-main">
            <div className="thread-stamp"><span>DIRECT LINE</span><b>✦</b></div>
            <div className="conversation-title-row">
              <h1>{activeConversation?.title ?? 'Choose a conversation'}<span className="heading-slash">／</span></h1>
              {activeConversation && <button type="button" className="path-edit-button conversation-edit-button" aria-label={`Edit details for ${activeConversation.title}`} title="Edit conversation details" onClick={() => editConversation(activeConversation)}>✎</button>}
            </div>
            <p><span className="online-pip" /> {activeConversation?.description || 'A story with more than one way forward'}</p>
            {(activeConversation?.tags?.length ?? 0) > 0 && <div className="branch-tags conversation-tags">{activeConversation?.tags?.map((tag) => <span key={tag}>#{tag}</span>)}</div>}
          </div>
          <div className="heading-meta"><span>ACTIVE PATH</span><strong>{activeBranch?.title ?? '—'}</strong><small>{messages.length} messages in view</small></div>
        </section>

        <div className={`conversation-content ${pathsOpen ? '' : 'paths-closed'}`}>
          <section className="message-column" aria-label="Conversation messages">
            <div className="timeline-label"><span>THE CONVERSATION SO FAR</span><i /><span>{messages.length ? new Date(messages[0].createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' }).toUpperCase() : 'NEW PATH'}</span></div>
            <div className="message-stream">
              {messages.map((message, index) => {
                const isYou = message.authorId === 'you';
                const anchoredBranches = branchByAnchor.get(message.id) ?? [];
                return (
                  <article className={`message-row ${isYou ? 'from-you' : 'from-contact'}`} key={message.id}>
                    {!isYou && <div className="message-avatar mara-avatar">M</div>}
                    <div className="message-stack">
                      <div className="message-meta"><span>{message.authorName.toUpperCase()}</span><time>{timeLabel(message.createdAt)}</time><span className="message-number">#{String(index + 1).padStart(2, '0')}</span></div>
                      <div className={`message-bubble ${isYou ? 'bubble-you' : 'bubble-contact'}`} style={{ backgroundColor: isYou ? theme.youMessage : theme.maraMessage, color: readableTextColor(isYou ? theme.youMessage : theme.maraMessage) }}>
                        {!isYou && <span className="bubble-notch" aria-hidden="true" />}
                        <p>{message.body}</p>
                        <button className="branch-action" onClick={() => void startBranch(message)} title="Start a new path from this message">
                          <span>↗</span><span>BRANCH FROM HERE</span>
                        </button>
                      </div>
                      {anchoredBranches.length > 0 && (
                        <div className="message-branches" aria-label="Paths started from this message">
                          {anchoredBranches.map((branch, branchIndex) => (
                            <button key={branch.id} className="branch-chip" onClick={() => void openBranch(branch.id)}>
                              <span>↳</span> {branch.title}<b>{String(branchIndex + 1).padStart(2, '0')}</b>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    {isYou && <div className="message-avatar you-avatar">Y</div>}
                  </article>
                );
              })}
              {messages.length === 0 && <div className="empty-thread"><span>✦</span><strong>A blank page.</strong><p>Send the first message and see where this path goes.</p></div>}
              {error && <div className="inline-error" role="alert">{error}</div>}
              {notice && <div className="inline-notice" role="status">{notice}</div>}
              <div ref={tailRef} />
            </div>
            <form className="composer" onSubmit={(event) => { event.preventDefault(); void sendMessage(); }}>
              <div className="composer-rail">
                <div className="sender-picker" role="group" aria-label="Send message as">
                  <span>SEND AS</span>
                  <button type="button" className={sendingAs === 'you' ? 'sender-option selected' : 'sender-option'} aria-pressed={sendingAs === 'you'} onClick={() => setSendingAs('you')}>YOU</button>
                  <button type="button" className={sendingAs === 'mara' ? 'sender-option selected' : 'sender-option'} aria-pressed={sendingAs === 'mara'} onClick={() => setSendingAs('mara')}>MARA · TEST</button>
                </div>
                <span className="composer-key">↵</span>
              </div>
              <textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void sendMessage(); } }} placeholder="Write what happens next…" aria-label="Write a message" rows={2} />
              <button className="send-button" type="submit" disabled={!draft.trim() || sending}><span>{sending ? 'SENDING' : 'SEND'}</span><b>↗</b></button>
              <small className="composer-hint">ENTER FOR A NEW LINE <span>·</span> SHIFT + ENTER TO SEND</small>
            </form>
          </section>

          <aside className={`path-panel ${pathsOpen ? 'panel-open' : ''}`} aria-label="Conversation path navigation">
            <div className="panel-title"><span>PATH MAP</span><b>✦</b></div>
            <p className="panel-intro">One conversation. Several possible futures.</p>

            {parentBranch && (
              <div className="path-section">
                <div className="path-section-label">PARENT PATH <i /></div>
                <PathCard branch={parentBranch} messages={messages} index={0} variant="parent" onOpen={() => void openBranch(parentBranch.id)} onEdit={() => editBranch(parentBranch)} />
              </div>
            )}

            {activeBranch && (
              <div className="path-section">
                <div className="path-section-label">CURRENT PATH <i /></div>
                <PathCard branch={activeBranch} messages={messages} index={0} variant="current" onEdit={() => editBranch(activeBranch)} />
              </div>
            )}

            <div className="path-section">
              <div className="path-section-label">PATHS FROM HERE <i /></div>
              {children.length > 0 ? children.map((branch, index) => (
                <PathCard branch={branch} messages={messages} index={index} key={branch.id} onOpen={() => void openBranch(branch.id)} onEdit={() => editBranch(branch)} />
              )) : (
                <div className="path-empty"><span>╱</span><strong>No branches yet</strong><small>Use “branch from here” on any message to open another route.</small></div>
              )}
            </div>

            {siblings.length > 0 && (
              <div className="path-section">
                <div className="path-section-label">SIBLING PATHS <i /></div>
                {siblings.map((branch, index) => <PathCard branch={branch} messages={messages} index={index} key={branch.id} onOpen={() => void openBranch(branch.id)} onEdit={() => editBranch(branch)} />)}
              </div>
            )}

            <div className="inheritance-note"><span>↳</span><p>Every path carries the conversation up to its starting message. Messages after that point stay on their own path.</p></div>
          </aside>
        </div>
      </main>
      {detailsEditor && (
        <div className="branch-editor-backdrop">
          <section className="branch-editor" role="dialog" aria-modal="true" aria-labelledby="branch-editor-title">
            <div className="branch-editor-heading">
              <div><span>{detailsEditor.item.type === 'branch' ? 'PATH DETAILS' : 'CONVERSATION DETAILS'}</span><h2 id="branch-editor-title">Edit {detailsEditor.item.type === 'branch' ? 'path' : 'conversation'} details</h2></div>
              <button type="button" className="branch-editor-close" aria-label="Close details" onClick={() => setDetailsEditor(null)}>×</button>
            </div>
            <p className="branch-editor-intro">Give this {detailsEditor.item.type === 'branch' ? 'route' : 'conversation'} a clear topic so it’s easy to recognize later.</p>
            <form onSubmit={(event) => void saveDetails(event)}>
              <label className="branch-field">TITLE
                <input autoFocus required maxLength={80} value={detailsEditor.title} onChange={(event) => setDetailsEditor({ ...detailsEditor, title: event.target.value })} placeholder={`What is this ${detailsEditor.item.type} about?`} />
              </label>
              <label className="branch-field">SUMMARY
                <textarea maxLength={240} rows={3} value={detailsEditor.description} onChange={(event) => setDetailsEditor({ ...detailsEditor, description: event.target.value })} placeholder="Add context or the main idea." />
              </label>
              <label className="branch-field">TOPIC TAGS
                <input maxLength={160} value={detailsEditor.tags} onChange={(event) => setDetailsEditor({ ...detailsEditor, tags: event.target.value })} placeholder="what-if, heist-plan, character-arc" />
                <small>Separate tags with commas. Up to five tags.</small>
              </label>
              <div className="branch-editor-actions">
                <button type="button" className="branch-cancel" onClick={() => setDetailsEditor(null)}>CANCEL</button>
                <button type="submit" className="branch-save" disabled={!detailsEditor.title.trim() || savingDetails}>{savingDetails ? 'SAVING…' : 'SAVE DETAILS'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function PathCard({ branch, messages, index, variant, onOpen, onEdit }: { branch: Branch; messages: Message[]; index: number; variant?: 'parent' | 'current'; onOpen?: () => void; onEdit: () => void }) {
  const anchor = messages.find((message) => message.id === branch.startMessageId);
  const className = `path-card${variant === 'parent' ? ' parent-card' : ''}${variant === 'current' ? ' current-card' : ''}`;
  const content = (
    <>
      {variant !== 'current' && <span className="path-card-icon">{variant === 'parent' ? '↑' : '↗'}</span>}
      <span className="path-card-copy">
        <strong>{branch.title}</strong>
        <small>{branch.description || (anchor ? `FROM: ${excerpt(anchor.body, 38)}` : variant === 'current' ? 'The path you are viewing' : 'A new route')}</small>
        {(branch.tags?.length ?? 0) > 0 && <span className="branch-tags">{branch.tags?.slice(0, 3).map((tag) => <span key={tag}>#{tag}</span>)}</span>}
      </span>
      <b className="path-index">{variant === 'current' ? 'NOW' : String(index + 1).padStart(2, '0')}</b>
    </>
  );
  return (
    <div className="path-card-row">
      {variant === 'current' ? <div className={className} aria-current="page">{content}</div> : <button className={className} onClick={onOpen}>{content}</button>}
      <button type="button" className="path-edit-button" aria-label={`Edit details for ${branch.title}`} title="Edit path details" onClick={onEdit}>✎</button>
    </div>
  );
}


