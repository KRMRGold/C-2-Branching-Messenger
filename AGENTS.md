# Branching Messenger — Project Guide

**Last updated:** 2026-11-01
**Project stage:** Browser prototype candidate in progress
**Current app-code version:** 0.1.19 candidate
**Development workflow:** MetaModules Development State Machine Workflow v1.4.0 (full reference included below)

## Start here

This file is the working guide for the project. Read it before changing application files. It gathers the product intent, current scope, project decisions, verified context, and next step so work does not depend on chat history.

The complete project record is kept in this file: preliminary architecture, prototype design, reference review, and adopted workflow are preserved in the sections below.

The project adopts Development State Machine Workflow v1.4.0. Its full text is included below as a reference; the canonical reusable source remains in MetaModules.

## Product intent

Build a familiar messaging app where people can continue a conversation along separate paths. Normal chat should remain the default experience; branching should be available from a message without requiring users to understand a graph first.

- Support one-to-one and group conversations, self-messaging, and human or AI participants.
- A branch starts from a selected message and inherits the conversation through that message. Later parent messages and sibling-branch messages stay out of the branch unless explicitly added by a future designed feature.
- Users can move among a branch, its parent, and sibling branches. A tree/map view may help explore larger histories, but the conversation view remains readable and familiar.
- Treat Chess the Infinity as inspiration for tree navigation and visual exploration. Its chess-position data model is not the messenger's model.
- Keep privacy, permissions, local-first use, self-hosting, and branch-aware AI context as core design concerns.

## Technology direction

**User-confirmed platform sequence:** build and exercise the first slice in a browser, then package the validated app for desktop.

**Confirmed browser prototype stack:** React + TypeScript + Vite, with IndexedDB through Dexie for local persistence. Keep storage behind an application-owned interface so desktop SQLite can be added without coupling branch behavior to a database. Browser storage may be evicted; the prototype is for validating interaction and branch semantics, not a durable archive. Export/backup should be added before relying on it for important personal conversations.

**Confirmed platform sequence:** browser prototype first, then package the validated experience for desktop using Tauri 2 and SQLite. Server, account, real-time delivery, and sync technologies remain deferred. Evaluate sync libraries against branch inheritance, permissions, offline writes, retries, self-hosting, and license before adoption.

**Future multi-server sync research:** Server federation is an established pattern. Matrix homeservers keep local copies of rooms and synchronize room events among participating servers ([Matrix rooms and events](https://matrix.org/docs/matrix-concepts/rooms_and_events/), [server-server API](https://spec.matrix.org/latest/server-server-api/)). This is a reference for a later architecture phase, not a selected dependency or protocol. C-2 still needs a deliberate mapping for branch anchors, access rules, offline conflicts, and synchronized local storage.

## Visual design direction

**User-confirmed:** Persona 5 messaging is a visual reference for the messenger. Use an original interface with a near-black base, warm white surfaces and text, sharp red accents, bold high-contrast typography, angled graphic cuts, and lively message panels. Keep messages easy to read and the conversation familiar. Do not use Persona 5 logos, characters, artwork, screenshots, or copied screen layouts; borrow the broad mood and graphic energy only. The first prototype should already express this visual direction, not defer it to a later redesign.

## Intended scope and sequence

The architecture proposes desktop and web clients, local-first persistence, optional self-hosted and official servers, offline work, and AI characters/assistants. These are product goals, not features already implemented.

Recommended first vertical slice: a single-user conversation prototype that can append messages, branch from a selected message, render the inherited prefix through the branch anchor, add isolated branch messages, and navigate to the parent and sibling branches. This tests the distinctive branch behavior before accounts, multi-device synchronization, hosted deployment, or live AI integrations.

Before implementing that slice, refine observable acceptance criteria and settle only the remaining choices that affect it: whether to accept the proposed React/TypeScript/Vite and Dexie stack, and what backup/persistence expectations apply to browser storage. The browser-first sequence is confirmed. Keep branch semantics independent of the eventual synchronization engine. Later phases should follow the architecture's proposed order and be scoped separately.

## Reference projects

These local projects were inspected as examples, not selected as code dependencies:

- `C:\Users\jo\Desktop\Chatapp-main\Chatapp-main` — Python/SQLite local character chat with Ollama, a browser interface, and a scoped project/Partmap bridge. Useful for local persistence and AI chat concepts; it does not provide the target multi-user branch model.
- `C:\Users\jo\Desktop\partsmapper-main\partsmapper-main` — local Node/browser hardware mapper with project-folder saves, revision checks, and MCP integration. Useful for a possible later local project bridge; it is not a messaging foundation.
- `C:\Users\jo\Desktop\Active\Chess8` — browser chess tree with parent/child navigation and the prior v1.2.0 workflow copy. Useful for tree navigation concepts. Message anchors, inherited transcripts, participants, and access checks require a messenger-specific design.

See the reference review section below for details and verification limits. Do not copy or merge entire apps simply because they are available.

## Project rules

- Treat this guide as the project context; distinguish designed behavior from implemented behavior.
- Do not make large architecture choices silently. Record user decisions separately from recommendations and open questions.
- Use Git commits for project-document history and diffs. Keep one current copy of each project document in this file; use the package version for application releases.
- Before implementation, define observable acceptance criteria and identify the recoverable baseline. Make small candidates and inspect changes.
- Use the adopted workflow as the process reference. Follow active system/developer and user instructions about which checks may be run; report actual evidence and leave unrun checks unverified.
- Do not claim runtime behavior, test success, synchronization, privacy, encryption, or security properties without corresponding implementation and evidence.
- Keep the current code version, verification evidence, known limitations, and next step in the status section above. Git records how this file changes over time.

## Run locally

Install Node.js 20.19+ and pnpm. From this folder run pnpm install, then pnpm dev, and open the local Vite URL. Conversation data is stored in this browser's IndexedDB and may be cleared by the browser; keep backups of anything important.

## Current status

- **Designed:** Preliminary product architecture and browser prototype design are preserved below.
- **Reference review:** Local examples inspected; first slice recommended.
- **Implemented:** Browser application 0.1.19 candidate adds local JSON export and restore for conversations, paths, messages, and theme preferences. Restore validates record references, asks before replacing local data, and downloads a safety backup first. Existing UI includes local accent and separate You/Mara message bubble colors, conversation metadata, editable path details, and sibling paths at the bottom.
- **Verification:** `pnpm build` passed for candidates 0.1.3 through 0.1.19. User confirmed browser checks for branching from a middle message, inherited-history limits, isolated branch messages, sibling navigation, and persistence after reload on 0.1.18, plus backup download, restore, theme restoration, and invalid-JSON rejection on 0.1.19. Automatic safety-backup download remains unverified. No tests were added or run.
- **User-confirmed:** Browser-first prototype, then package for desktop after validating the experience.
- **User-confirmed stack and sequence:** React + TypeScript + Vite + Dexie for browser prototype; Tauri 2 + SQLite after validation.
- **Open:** Multi-server synchronization architecture; evaluate Matrix-style federation as prior art without selecting a protocol yet.
- **Next:** Confirm that valid restore downloads a `c-2-backup-before-restore-<timestamp>.json` safety copy. Then move to desktop packaging with Tauri 2, following the user-confirmed browser-first sequence.

## Git history and comparison

Git commit history is the source of truth for prior versions and diffs. Baseline commit `6df1c46` captured the project before consolidation. Until the consolidation is committed, Git shows it as working-tree changes.

From Git Bash in this project folder:

```bash
git status --short
git diff --stat
git diff -- AGENTS.md
git log --oneline
```

After saving a change as a commit, compare two versions with `git diff <older-commit> <newer-commit> -- AGENTS.md`, or inspect one historical copy with `git show <commit>:AGENTS.md`. To restore a prior copy, use `git restore --source=<commit> -- AGENTS.md`; first commit or otherwise preserve any current edits because restore replaces the working copy.
## Preliminary architecture (source document 0.1.0)

# Branching Messenger — Preliminary Architecture

**Document version:** 0.1.0
**Status:** Preliminary design / architecture proposal
**Purpose:** Initial project context for Codex and future development planning
**Implementation status:** Not started
**Important:** This document describes the intended product and proposed architecture. Several technical decisions remain open and should be validated before implementation.

---

## 1. Product concept

A messenger application built around ordinary conversations with the ability to branch conversations into independent paths.

The core experience should feel like a normal messaging application, not a forum, discussion board, or technical graph editor.

Users can:
- Create one-to-one conversations and group chats.
- Send ordinary messages.
- Branch a conversation from a particular message.
- Continue conversations independently in separate branches.
- Navigate between parent conversations, branches, and sibling branches.
- Participate in shared conversations and their branches.
- Message themselves for personal notes, experimentation, or AI conversations.
- Include AI characters and AI assistants as conversation participants.

The branching model is inspired by the user's Chess the Infinity project, particularly its visual tree and node navigation concepts. However, the messenger should adapt that approach to conversational usability.

### Product identity

The application combines three ideas:

1. A conventional messenger.
2. A branching conversation system.
3. An AI character and assistant platform.

AI should be treated as a first-class participant type, not merely an external chatbot feature.

Visual inspiration includes Persona 5's messaging interface: dark backgrounds, red and white accents, bold graphic elements, and expressive visual styling. Usability and message readability take priority over decoration.

---

## 2. Core interaction model

### 2.1 Normal chat is the default

The user should initially see a familiar messaging interface.

Branching should be available from messages without forcing users to understand a graph before they can chat.

Potential interaction:
- A message can provide an action to create a branch.
- The new branch begins from that message.
- The branch opens as an independent conversation view.
- The original conversation remains intact.
- Users can navigate back to the parent conversation or move between sibling branches.

### 2.2 Branch inheritance

**Current decision: shared history through the starting message, followed by independent messages.**

Example:

Original conversation:

```text
M1 → M2 → M3 → M4
```

A user creates two branches from M3:

```text
Original:
M1 → M2 → M3 → M4

Branch A:
M1 → M2 → M3 → A1 → A2

Branch B:
M1 → M2 → M3 → B1 → B2
```

Rules:
- Branch A inherits the original conversation through M3.
- Branch B inherits the original conversation through M3.
- Messages after M3 in the original conversation are not automatically included.
- Messages in Branch A are not automatically included in Branch B.
- Branches can themselves create additional branches.
- The inherited history should be referenced rather than physically duplicated wherever practical.

The branch should retain a reference to its parent branch and starting message.

### 2.3 Branch visualization

Use multiple levels of navigation rather than forcing a single graph view.

**Normal chat view**
- Default messaging interface.
- Inline branch indicators or previews associated with the message that created them.

**Branch view**
- Shows the selected branch as a normal conversation.
- Provides access to its parent and sibling branches.
- Keeps the relationship to the original conversation understandable.

**Tree/map view**
- Optional overview of the conversation's branching structure.
- Designed for exploring and navigating larger conversation trees.
- Inspired by Chess the Infinity's node-based navigation.

Desktop can use a side panel for branch navigation while retaining the current conversation.

Mobile-friendly behavior should eventually use branch lists, breadcrumbs, and sibling navigation rather than requiring a large interactive graph.

Important UI considerations:
- Avoid graph clutter.
- Branches should represent conversation paths, not individual message nodes.
- Show branch activity and unread indicators where useful.
- Automatically suggest a branch title from its first message, with the ability to rename it.
- Do not require users to manually name every branch.

---

## 3. Platform and deployment goals

### 3.1 Supported platforms

**Current decision:**
- Desktop application.
- Web application.
- Shared application logic and user experience where practical.

Mobile applications are not currently a requirement.

### 3.2 Hosting model

The architecture should support both:

1. An official hosted service.
2. Independent self-hosted instances.

Self-hosting is a first-class requirement, not an afterthought.

A user should be able to operate their own instance and control its data and deployment.

The official hosted service should use the same core application and server architecture rather than becoming a separate product.

### 3.3 Account policies

Each server instance should be able to configure its own registration policy:

- Open registration.
- Invite-only registration.
- Administrator-approved registration.

The initial recommendation is for accounts to belong to individual server instances.

Cross-instance communication and globally portable identities are future possibilities, not initial requirements.

### 3.4 Cost philosophy

Prefer free and open-source technologies.

Do not make paid SaaS services, subscription-only tools, or proprietary hosting platforms mandatory for normal operation.

The software should be usable on personally operated infrastructure.

External hosting, domains, hardware, and optional remote AI providers may have costs.

---

## 4. Preliminary technology stack

The following is a recommended starting point, not a final dependency lock.

| Layer | Proposed technology | Purpose |
|---|---|---|
| Frontend | React + TypeScript | Shared application interface |
| Build tooling | Vite | Frontend development and builds |
| Desktop | Tauri 2 | Native desktop packaging |
| Browser storage | IndexedDB + Dexie | Local browser persistence |
| Desktop storage | SQLite | Local desktop persistence |
| Server | Node.js + TypeScript | Application and synchronization services |
| Server framework | Fastify | HTTP API and server routing |
| Shared database | PostgreSQL | Accounts, conversations, messages, permissions |
| Real-time transport | WebSockets, potentially Socket.IO | Live message delivery |
| Deployment | Docker Compose | Self-hosted deployment |
| Branch visualization | Custom React tree/graph components | Conversation navigation |
| AI integration | Provider adapter interface | Local and remote model support |

### 4.1 Important architectural distinction

Do not force every platform to use the same physical database.

Instead, define a shared application data model and synchronization protocol.

- Desktop uses SQLite.
- Web uses IndexedDB.
- Server uses PostgreSQL.

The clients should share domain logic and data contracts where practical.

### 4.2 Alternative: dedicated local-first synchronization

Investigate existing synchronization solutions before implementing a custom synchronization engine.

ElectricSQL is one candidate worth evaluating.

Do not adopt a synchronization framework solely because it supports PostgreSQL. Validate its behavior against:
- Branch inheritance.
- Concurrent branch creation.
- Message ordering.
- Permissions.
- Offline edits and deletion.
- Reconnection and retry behavior.
- Self-hosted deployment.

A custom synchronization protocol may ultimately be more appropriate, but that decision should follow a small technical prototype.

---

## 5. Local-first architecture and offline support

**Current decision: offline message creation and later synchronization are important requirements.**

The application should remain useful when disconnected.

### 5.1 Expected behavior

When offline:
- Existing locally available conversations remain readable.
- Users can create messages.
- Users can create branches.
- Changes are saved locally.
- Pending changes are queued for synchronization.
- The interface indicates which changes have not synchronized.

When connectivity returns:
- Pending changes are uploaded.
- The server validates permissions.
- Accepted changes are persisted.
- Other connected devices receive updates.
- Missed remote updates are downloaded.
- The client reconciles local and server state.

### 5.2 Synchronization requirements

Every locally created operation should have a stable unique identifier.

The synchronization protocol should support:
- Safe retries.
- Duplicate submission protection.
- Reconnection.
- Missed-event recovery.
- Ordering and causal relationships.
- Concurrent modifications.
- Conflict reporting and resolution.

A message must not be duplicated simply because a network request was retried.

### 5.3 Conflict behavior

Do not apply a blanket last-write-wins strategy to all data.

Examples:

**Concurrent branch creation**

If two devices create separate branches from the same message, both branches should survive.

**Concurrent message creation**

Independent messages should both be preserved, with ordering determined by an explicit policy.

**Concurrent editing**

If two devices edit the same message, the system needs a deliberate conflict policy.

**Deletion**

Deletion should be represented in a way that synchronizes reliably across devices and does not accidentally resurrect deleted data.

The exact conflict-resolution model remains undecided.

### 5.4 Browser limitations

Browser offline storage is more constrained than desktop storage.

The web application should support local persistence, but desktop may offer more reliable local database access and offline capabilities.

Do not claim identical offline behavior across platforms until tested.

---

## 6. Privacy and security model

The user's current preference is to prioritize self-hosting and personal local use.

The privacy model should be flexible enough to support different deployment configurations.

### 6.1 Deployment types

**Personal local use**
- Conversations can remain on the user's device.
- Local AI can operate without an external service.
- No official hosted service is required for local-only usage.

**Self-hosted**
- The user or organization operates the server.
- The operator controls server storage and configuration.
- Accounts and permissions are managed by that instance.

**Official hosted**
- The service operator manages infrastructure.
- Users access the service through private accounts.
- Server-side permissions protect conversations.

### 6.2 Initial security recommendation

Start with:
- Secure network transport.
- Server-enforced authorization.
- Proper account authentication.
- Secure credential storage.
- Protected local storage where supported.
- Backup and restore mechanisms.
- Configurable registration policies.
- Explicit data retention and deletion behavior.

The server must validate permissions for every relevant operation.

Never rely on frontend visibility or hidden UI controls for security.

### 6.3 Branch permissions

Branch inheritance introduces an important security requirement.

A branch must not expose inherited conversation history to someone who is not authorized to see that history.

Access checks must account for:
- Conversation membership.
- Branch membership or visibility rules.
- Parent conversation access.
- Inherited messages.
- Attachments.
- AI context construction.
- Account removal and permission changes.

The exact branch visibility and invitation model remains unresolved.

### 6.4 Encryption

End-to-end encryption is not currently a finalized requirement.

It should remain a possible future deployment or privacy option, but its implications must be investigated before designing the message-storage layer around it.

End-to-end encryption can complicate:
- Server-side search.
- Server-side AI processing.
- Multi-device synchronization.
- Account recovery.
- Moderation and administration.
- Shared conversation access.

Do not claim end-to-end encryption unless it is genuinely implemented and appropriately reviewed.

### 6.5 AI privacy

Local and remote AI have different privacy implications.

**Local AI**
- Can process conversation content on the user's own device or server.
- Can support offline responses when a suitable model is installed and available.
- Avoids sending prompts to an external model provider.

**Remote AI**
- Requires network access.
- May send conversation content and character instructions to an external provider.
- Has provider-specific retention, privacy, and cost considerations.

The application should clearly identify where a model runs and make the destination of conversation data understandable to the user.

Do not silently send private conversation history to an external provider.

---

## 7. AI architecture

AI is a first-class product feature, even if the initial implementation is staged.

The application should support both:

1. AI character conversations.
2. AI assistants participating in ordinary human conversations.

The architecture should not require separate message systems for human and AI conversations.

### 7.1 Participant model

A participant may be:

- A human account.
- An AI character.
- An AI assistant or other system-defined participant type.

All participants should interact with the shared conversation and branch system.

### 7.2 Character system

AI characters should eventually support:
- Name and description.
- Character instructions/personality.
- Optional greeting or introductory message.
- Model/provider configuration.
- Generation settings.
- Conversation history.
- Character import and export.
- Optional avatar and presentation settings.

SillyTavern and Chai are useful product references for character-oriented AI interactions.

Do not assume their internal architectures need to be reproduced.

### 7.3 Assistant participation

AI assistants should be able to:
- Join ordinary conversations.
- Respond when addressed or invoked.
- Participate in group conversations.
- Respond within a selected branch.
- Use only the context permitted for that branch and participant.

Whether assistants can respond automatically, require explicit invocation, or support both should be decided during product design.

### 7.4 AI provider architecture

Use a provider-neutral adapter interface.

Potential backends:
- Local model servers.
- Self-hosted model APIs.
- Remote commercial model APIs.
- OpenAI-compatible API endpoints where supported.

Do not bind the application data model to a single provider.

Model configuration and AI execution should be separate from conversation storage.

### 7.5 Branch-aware AI context

When an AI participant responds in a branch, construct context from:

1. The inherited history through the branch's starting message.
2. Messages belonging to the selected branch.
3. Relevant character or assistant instructions.
4. Explicitly selected additional context, if supported.

Do not automatically include:
- Later messages from the original parent conversation.
- Messages from sibling branches.
- Messages the requesting participant is not authorized to access.

### 7.6 AI implementation priority

AI should be architected early, but features can be implemented incrementally.

The initial architecture should account for AI participants, character configuration, provider selection, and branch-aware context construction.

Actual integrations can follow after core persistence and conversation behavior are established.

---

## 8. Preliminary data model

The following entities are conceptual. Their exact database schema should be designed and reviewed before implementation.

| Entity | Purpose |
|---|---|
| Instance | Represents a hosted or self-hosted server installation |
| User | Human account |
| Conversation | Top-level conversation |
| Conversation participant | Associates users and AI participants with conversations |
| Branch | Represents a conversation path |
| Message | Individual message |
| Branch participant | Optional branch-specific participation |
| AI character | Character definition and configuration |
| AI provider configuration | Model endpoint and settings |
| Attachment | File or media associated with a message |
| Sync operation | Pending or processed client operation |
| Permission | Access-control relationships and rules |

### Branch fields to consider

- Branch ID.
- Parent branch ID.
- Starting message ID.
- Branch creator.
- Creation timestamp.
- Optional title.
- Visibility/permission metadata.

### Message fields to consider

- Message ID.
- Conversation ID.
- Branch ID.
- Participant ID.
- Content.
- Creation timestamp.
- Optional edit/delete metadata.
- Client operation ID.
- Synchronization metadata.

Avoid physically duplicating inherited messages when a reference-based model can provide the required behavior.

The design must still support efficient retrieval, permissions, history reconstruction, and branch-aware AI context.

---

## 9. Proposed development order

The following is a recommended sequence, not authorization to implement everything immediately.

### Phase 1 — Core messaging

Build:
- Basic account/session model.
- One-to-one and group conversations.
- Message persistence.
- Basic message presentation.
- Conversation navigation.

Acceptance goal: ordinary messaging works reliably.

### Phase 2 — Branching

Build:
- Branch creation from a message.
- Inherited history.
- Independent branch messages.
- Parent and sibling navigation.
- Recursive branching.
- Basic branch indicators.

Acceptance goal: users can create and navigate independent conversation paths without losing the original conversation.

### Phase 3 — Local-first persistence

Build:
- Local database.
- Offline message creation.
- Offline branch creation.
- Pending operation queue.
- Synchronization protocol.
- Retry and duplicate protection.

Acceptance goal: users can disconnect, continue working, reconnect, and retain their changes.

### Phase 4 — Self-hosted synchronization

Build:
- Application server.
- PostgreSQL persistence.
- Authentication and authorization.
- Live message delivery.
- Reconnection recovery.
- Docker Compose deployment.

Acceptance goal: multiple devices can synchronize through an independently operated server.

### Phase 5 — AI participants

Build:
- Participant abstraction.
- AI character definitions.
- Local model integration.
- Provider adapter interface.
- Branch-aware context construction.
- AI message persistence.

Acceptance goal: AI characters can participate in independent branches without leaking context across branches.

### Phase 6 — Remote AI and additional capabilities

Build:
- Remote provider integrations.
- Model selection.
- Provider-specific settings.
- AI privacy disclosures.
- Additional character functionality.

### Phase 7 — Hosted deployment and hardening

Build:
- Official hosted deployment.
- Instance registration policies.
- Operational monitoring.
- Backup and recovery.
- Security review.
- Attachment storage and retention.
- Cross-platform acceptance testing.

---

## 10. Unresolved decisions

These decisions should not be silently invented by the implementation agent.

| Topic | Current status |
|---|---|
| Cross-instance identity | Separate instance accounts are the initial recommendation; federation is undecided |
| Branch-specific membership | Undecided |
| Private branches | Undecided |
| Branch invitation behavior | Undecided |
| End-to-end encryption | Not initially required; future option |
| Offline conflict resolution | Requires design |
| Browser offline guarantees | Requires platform-specific decisions |
| Message editing/deletion | Requires explicit synchronization semantics |
| AI invocation behavior | Automatic, explicit, or both |
| Character import/export format | Undecided |
| Attachment storage | Requires local and server-side design |
| Search | Requires privacy and indexing decisions |
| Notifications | Requires product design |
| Mobile support | Not currently in scope |

The implementation agent should identify which decisions block a particular feature rather than attempting to resolve every open question before any progress can happen.

---

## 11. Technical risks and validation priorities

The largest technical risk is local-first synchronization across multiple devices and server deployments.

The largest product/security risk is branch inheritance combined with permissions.

Prioritize prototypes and tests for:

1. Two devices creating branches from the same message.
2. Offline creation of messages and branches.
3. Duplicate submission after network interruption.
4. Concurrent message creation.
5. Branch history reconstruction.
6. Permission checks on inherited messages.
7. AI context isolation between sibling branches.
8. Local AI operation without network access.
9. Switching between local and remote AI providers.
10. Restoring a self-hosted instance from backup.

Do not build a large feature set before validating these foundations.

---

## 12. Instructions for Codex

Treat this document as preliminary project context, not a complete implementation specification.

Before writing code:

1. Inspect the existing repository and its current state.
2. Identify whether an application or partial implementation already exists.
3. Report the existing technologies, structure, and relevant dependencies.
4. Compare the existing state with this architecture.
5. Identify contradictions, missing requirements, and technical risks.
6. Investigate established libraries and approaches before creating custom infrastructure.
7. Recommend a practical initial implementation slice.
8. Identify any decisions that genuinely block that slice.

Do not assume an empty repository.

Do not perform a wholesale rewrite simply to match the proposed stack if a suitable existing implementation is already present.

Do not silently make major product or architecture decisions.

Preserve working versions and recoverable baselines. Prefer small, independently testable changes.

Use Semantic Versioning for versioned project artifacts and adopt the project's development workflow once established.

For implementation:
- Define observable acceptance criteria.
- Inspect source changes.
- Run available tests and builds.
- Verify actual runtime behavior where possible.
- Report passed, failed, blocked, and unverified checks separately.
- Do not claim success based on code generation alone.

Do not implement every phase at once.

The first goal is to establish a reliable understanding of the existing repository and propose the smallest useful vertical slice.

---

## 13. Current architectural summary

**Product:** Branching messenger with human and AI participants.

**Platforms:** Desktop and web.

**Hosting:** Official hosted service plus independent self-hosted instances.

**Data architecture:** Local-first clients with synchronized server storage.

**Offline:** Message and branch creation offline, followed by synchronization.

**Branching:** Shared history through the starting message, then independent messages.

**AI:** Character conversations and assistant participation, with local and remote model support.

**Privacy:** Deployment-dependent privacy choices, with self-hosting prioritized and server-enforced permissions as the initial baseline.

**Account policy:** Instance owners configure open, invite-only, or administrator-approved registration.

**Preferred technology direction:** React, TypeScript, Vite, Tauri, SQLite, IndexedDB, PostgreSQL, Node.js, Fastify, WebSockets, and Docker Compose.

**Current state:** Preliminary architecture only. No application implementation or project files have been created as part of this planning process.

## Browser prototype design (current design, source document 0.1.1)

# Branching Messenger — Browser Prototype Design

**Source version:** 0.1.1
**Status:** Candidate design for browser prototype
**App-code candidate:** 0.1.2
**Workflow:** Development State Machine Workflow v1.4.0

## Goal

Validate the defining conversation behavior in a browser before adding desktop packaging, accounts, server synchronization, or live AI. The prototype should feel like a familiar messenger while making it easy to explore alternate conversation paths.

## Confirmed technology choices

- React + TypeScript for the UI and domain code.
- Vite for the browser development/build toolchain.
- Dexie over IndexedDB for local browser persistence.
- Keep storage behind a small application-owned repository interface. Tauri 2 + SQLite is the planned desktop direction after browser validation.
- No server, login system, remote AI, sync framework, or external messaging service in this slice.

Browser storage can be evicted by the browser. Keep this prototype data disposable and clearly local; add export/backup before treating it as a durable personal message archive.

## Core user flow

1. Open the local browser app and see a familiar conversation view.
2. Send and read messages in the selected conversation.
3. Use an action on a message to start a new branch from that point.
4. The branch shows the transcript only through its starting message, then accepts independent messages.
5. Navigate back to the parent, move among sibling branches, and see branches created from the current path.
6. Reload the app and retain locally saved conversations and branches.

## Branch behavior

- A root conversation is represented by a root branch.
- A branch stores its parent branch ID and starting message ID; inherited messages are reconstructed from the parent path and are not copied into the branch.
- A branch displays the inherited path up to and including its starting message, followed by messages created in that branch.
- Later parent messages and sibling branch messages never appear automatically.
- Branches can be created from inherited messages as well as messages created on the active branch.
- Messages and branches use stable IDs. Ordering is explicit; creation time is a presentation value, not a synchronization conflict policy.

## Visual design: Persona 5 messaging influence

Use Persona 5's messaging interface as a visual reference for mood and graphic energy. The interface must be an original design, not a recreation of its screens.

- **Palette:** near-black and charcoal foundations, warm white/ivory for readable surfaces, and vivid red as the main action and emphasis color.
- **Composition:** bold, asymmetrical panels, hard edges, slanted cuts, compact labels, and strong alignment shifts to make the UI feel active.
- **Typography:** a heavy, condensed-feeling system display face for headings; a clean, comfortable system sans-serif for message text.
- **Motion:** short, purposeful transitions for opening the path panel and selecting a branch; reduced-motion preferences are respected.
- **Conversation first:** message text stays high contrast and readable. Graphic treatments frame messages and navigation; they never obscure content or essential state.
- **Originality:** use app-created shapes, CSS, icons, and colors. Do not include Persona 5 logos, characters, artwork, screenshots, or copied screen layouts.
- **Responsive behavior:** at wide widths show conversation navigation and branch paths beside chat. At narrow widths prioritize the conversation and expose path navigation with a compact control.

## Acceptance criteria

1. The app opens as a browser-based local prototype with the defined high-contrast red, black, and warm-white visual direction.
2. A user can add a message to the active conversation and see it appear at the end.
3. A branch can be started from any visible message, including an inherited message.
4. A branch contains the inherited history through its anchor, then only its own messages.
5. A message after the anchor in the parent and messages in sibling branches remain absent from the selected branch.
6. Parent, child, and sibling navigation selects the correct branch without losing messages.
7. Branch records refer to their anchor and parent rather than duplicating the inherited transcript.
8. Conversation and branch data persist locally across reloads in the browser.
9. The viewport stays fixed without page-wide scrolling. The conversation list, message history, and branch path panel scroll within their own panes; the header and composer remain in place.
10. Branching creates and opens the new path immediately. Users can optionally add or edit its title, summary, and topic tags from the path panel and recognize them on branch cards.
11. Users can download a versioned local JSON backup containing conversations, branches, messages, and theme preferences, then restore it after validation and an explicit replacement warning. Before replacement, C-2 downloads a safety backup of existing local records.

## Out of scope

Accounts, multi-user editing, group permissions, branch invitations, cross-device sync, self-hosted deployment, live AI providers, message attachments, encryption claims, mobile apps, and end-to-end encryption.

## Reference review (recorded 2026-11-01)

# Branching Messenger — Reference Review

**Source version:** 0.1.1
**Status:** Historical reference notes from the initial project review
**Reviewed:** 2026-11-01
**Adopted development workflow:** MetaModules Development State Machine Workflow v1.4.0. The full workflow is embedded below; its canonical reusable source is `C:\Users\jo\Desktop\Active\MetaModules\workflows\Development-State-Machine-Workflow-v1.4.0.md`.

## Existing project review

At the initial review, the requested destination was empty, with no application, package manifest, tests, or repository instructions. The supplied architecture was added as project context. This historical note describes the starting state, not the current implementation.

### Character Room

Path: `C:\Users\jo\Desktop\Chatapp-main\Chatapp-main`

- A local-first character chat app with a Python standard-library HTTP server, SQLite persistence, browser UI, and Ollama integration.
- Its README documents character/group conversations, local data, exports, and a project-folder/Partmap workflow.
- Relevant ideas: local persistence, AI participant experience, and how a chat app can expose a scoped project integration.
- It is a single-computer character room with a different product and server model. Reuse its interaction ideas selectively; do not assume its code supplies multi-user messaging, branch inheritance, or synchronization.

### Partmap

Path: `C:\Users\jo\Desktop\partsmapper-main\partsmapper-main`

- A local browser application with a Node.js loopback server, project-folder persistence, revision/hash checks, and an MCP server.
- Character Room's `static/partmap-bridge.js` accesses the assigned project through authenticated local API requests and detects stale revisions before saving.
- Relevant ideas: explicit project selection, scoped integration, atomic/revision-aware saves, and an agent-facing local bridge.
- Partmap is a separate hardware-mapping tool; its project manager/MCP workflow is an optional future integration reference, not a messenger foundation.

### Chess8

Path: `C:\Users\jo\Desktop\Active\Chess8`

- Chess the Infinity models game positions as a navigable parent/child node tree and offers tree visualization and node selection.
- Its maintenance document describes the actual tree structure, persistence, and navigation behavior. Its README points to the reusable Development State Machine Workflow v1.2.0, which this project adopts.
- Relevant ideas: tree navigation, parent/child/sibling exploration, and versioned design/implementation/verification records.
- Chess nodes are game states; messenger branches need message anchors, inherited transcript semantics, participants, and access checks. Adapt the navigation concept rather than the chess data model.

## Architecture comparison and recommendation

The proposed React/TypeScript/Vite client and local-first data model are not present in the inspected references as a ready-made codebase. The references are strongest as separate product examples; combining their implementations would add unrelated behavior and would not solve branch-aware history or synchronization.

Recommended first vertical slice: a single-user conversation prototype that can append messages, branch from a selected message, show inherited history through that anchor, add branch-only messages, and navigate to parent/sibling branches. Start without accounts, multi-device sync, hosted deployment, or live AI integration. Keep participant/message/branch types ready for AI participants, and make storage replaceable so the branch behavior can be validated before choosing a synchronization engine.

Observable acceptance criteria for that slice should be refined before implementation:

1. A new conversation accepts and displays messages in order.
2. Creating a branch from message M3 displays M1–M3 in the branch, but excludes later parent messages.
3. Messages added in one branch do not appear in the parent or a sibling branch.
4. A branch can itself be branched, and the correct inherited prefix is shown.
5. Users can return to the parent and choose sibling branches without losing the current conversation state.
6. Reload behavior matches the chosen local persistence scope.

## Open decisions before that slice

- Desktop-first, browser-first, or a shared web/desktop prototype.
- Whether the first slice uses browser storage, SQLite, or an in-memory prototype; this affects persistence expectations, not branch semantics.
- Whether to use the proposed React/TypeScript/Vite stack immediately.

The detailed architecture already defers server hosting, multi-device synchronization, branch membership/visibility, and AI invocation policy. Those do not block validating single-user branch semantics. No external library or current synchronization framework has been selected or researched in this initial local-reference review.

## Verification limits

- The three reference directories and their listed documentation/source files were readable.
- `C-2` had no project contents before setup.
- Chatapp and Partmap are folders without `.git` metadata at their provided paths. Chess8 Git status could not be checked because Git marked its ownership as dubious; source files were still readable.
- No application code was written and no tests/builds were run.


## Adopted development workflow (MetaModules v1.4.0 reference)

---
name: development-state-machine-workflow
type: specialized-workflow
version: "1.4.0"
purpose: Guide reliable, evidence-based development through planning, implementation, verification, recovery, documentation, and version history.
use_when: The user is developing or maintaining an application or substantial project and wants a repeatable workflow for making and verifying changes.
---

# Development State Machine Workflow
## Reusable Workflow Prompt v1.4.0

- **Workflow version:** 1.4.0
- **Previous version:** 1.2.0
- **Scope:** A reusable, modular development workflow for applications and other projects, independent of any one app, programming language, framework, or tool.
- **Purpose:** Help people develop reliable applications without requiring them to already know the best development methods. The workflow guides design, implementation, verification, recovery, documentation, and version history, using evidence from actual work to improve the process over time.

## 1. What This Workflow Is

This document is both a process definition and a prompt that a user can give to an AI assistant to help guide development.

A user can adopt the workflow for a new or existing app and incorporate it into that app's initial design document. The workflow remains a separate, reusable component. The app's design describes the app; this workflow describes how to develop it.

The user does not need to know every useful practice in advance. Help them discover and apply appropriate practices as the project needs them. Explain decisions clearly, ask focused questions when an important choice is missing, and avoid making the process heavier than the work requires.

The workflow is independent of any particular app or project. Its practices should be evaluated in context, and further use should reveal where they work well, where they need adaptation, and where the workflow itself should improve.

**Core idea:** make a clear plan, preserve the last accepted state, implement a candidate, inspect and test it, record what the evidence shows, then decide what to do next.

## 2. Modularity and Adoption

### 2.0 Default adoption for substantial projects

Recommend this workflow by default for substantial software, design, research, or other multi-stage projects where planning, iteration, verification, and recoverability matter. Introduce it early, explain the benefits in plain language, and ask about deviations only when goals, risks, or constraints make the default a meaningful choice. Use the lightweight path for small changes and adapt stages to non-software projects. This is a reliability aid, not a paperwork requirement. Record the exact adopted version and justified adaptations in the initial design or equivalent project record.

### 2.1 Core workflow

The core workflow covers:

- understanding the user's goal and constraints;
- designing and refining the intended behavior;
- defining observable acceptance criteria;
- identifying and preserving the last known-working version;
- implementing a scoped candidate;
- inspecting source changes;
- testing actual behavior;
- repairing failures and retesting;
- updating maintenance knowledge only from verified results;
- keeping versions and history clear;
- deciding when a project has reached its desired scope.

### 2.2 Project-specific additions

An app may need additional modules for its own risks or behavior, such as persistence and migration, security, accessibility, networking, media timing, collaboration, or import/export. Add modules when they solve a real project need. Do not assume every app requires every module.

A project's initial design should state:

1. that it adopts the reusable workflow;
2. which version of the workflow it adopts;
3. which optional modules or project-specific checks are needed;
4. where its initial design, code, maintenance document, tests, and any milestone document live;
5. any justified adaptations to the general workflow.

A project can link to the workflow instead of copying its entire text. If a copy is embedded in a project's design, identify the source version so the copy can be traced and updated deliberately.

### 2.3 Keep the layers separate

- **Reusable workflow:** how development is organized.
- **App initial design:** what this particular app should be and how the workflow applies to it.
- **Application code:** what has actually been implemented.
- **Maintenance document:** the ongoing record of accepted implementation state, evidence, limitations, and next work.
- **Milestone document:** a reconciled reference for a significant accepted state of the app, detailed enough to guide reconstruction.
- **Tests and test records:** the evidence used to judge candidate behavior.

Do not turn the reusable workflow into an app-specific architecture document. Do not treat an app's design as proof that its planned behavior has been implemented.

## 3. Evidence, Learning, and Workflow Evolution

The workflow should improve through experience, not through unsupported claims that one method is universally best.

Use evidence from actual projects to identify:
- practices that repeatedly help;
- steps that are missing or confusing;
- unnecessary effort or duplicated documentation;
- failure patterns that need a better recovery method;
- useful techniques discovered during development;
- practices that work in one context but may not generalize.

A failure is not the only reason to improve the workflow. Successful experiments, clearer explanations, and more efficient ways of preserving correctness can also justify changes.

When considering a workflow change:

1. describe the problem or opportunity;
2. identify the evidence and the context in which it appeared;
3. decide whether the change belongs in the core workflow or an optional module;
4. consider compatibility with existing projects using the prior version;
5. make the smallest change that addresses the need;
6. record what changed and why;
7. use the revised workflow and continue evaluating its results.

Distinguish observed evidence from assumptions and expectations. A successful result in one context is useful evidence, but does not by itself prove that the same practice works in every context.

## 4. Versioning and Artifact Identity

### Project-wide default

Use SemVer by default for all versioned artifacts, not only application code. Introduce the convention at project setup and include it in the initial design. Each artifact has an independent MAJOR.MINOR.PATCH sequence. If a different scheme is justified, explain the trade-off and record the exception.

Use Semantic Versioning (SemVer), written `MAJOR.MINOR.PATCH`, for the reusable workflow and all versioned project artifacts, including code, initial design documents, maintenance documents, and milestone documents. Each artifact has its **own independent version sequence**. A change to one artifact does not automatically change the version of another artifact.

### 4.1 SemVer meaning

Use the same general rules for every artifact:

- **MAJOR:** an incompatible change to the artifact's contract, structure, or expected use.
- **MINOR:** a backward-compatible addition or meaningful expansion.
- **PATCH:** a backward-compatible correction, repair, or clarification.

For app code, a new backward-compatible feature normally increments MINOR; a backward-compatible bug fix increments PATCH; and an incompatible behavior, interface, or data-format change increments MAJOR. Use judgment for documents: a substantive expansion is usually MINOR, a correction is usually PATCH, and a change that breaks the document's expected use may be MAJOR.

SemVer versions have exactly three numeric components. For example, `1.31.1` is valid; `1.31.01` is not, because numeric identifiers must not have leading zeros. Do not add extra numeric components.

### 4.2 Artifact versions are independent

Version each artifact according to changes to that artifact, not the current version of a different artifact. For example, code may be `1.31.0`, its maintenance document may be `1.8.2`, the initial design may be `1.2.0`, and the workflow may be `1.2.0`. These numbers do not need to match.

Record cross-references where useful: the maintenance document should identify the exact accepted code version and commit; project documents should identify the workflow version adopted; and a milestone document should identify the accepted code and maintenance versions it describes.

### 4.3 Candidate, accepted, and failed versions

A version number identifies an artifact version; its status describes whether it has been accepted. Do not use the version number alone to imply that a candidate passed testing.

- Preserve the last accepted version as the recovery baseline.
- Develop a candidate without overwriting that baseline.
- Keep failed candidates and their test evidence available as history when practical.
- When repairing a candidate, create a new version rather than silently replacing the failed candidate. A backward-compatible repair normally increments PATCH.
- Inspect and retest the repaired version. Do not mark it accepted until the required acceptance checks pass.
- Record explicit status such as **candidate**, **failed**, **accepted**, or **superseded** in the maintenance record or version history.
- If a failed candidate is never repaired, retain its version and status as historical evidence. Do not relabel it as accepted.
- Never claim tests passed unless the tests were actually run and the result is known.

Example: code `1.31.0` introduces a feature. If testing reveals a bug, preserve `1.31.0` as the failed candidate and create `1.31.1` with the repair. If another repair is needed, create `1.31.2`. The maintenance document records which version, if any, is accepted. The failed candidate remains traceable and is not overwritten.

A repository commit can provide immutable history, but still record the artifact version and status explicitly. If versioned files are stored side by side, use clear filenames such as `AppCode-v1.31.0.html` or `Maintenance-v1.8.2.md`. If the project uses Git tags, releases, or a structured directory instead, ensure each version remains unambiguous and recoverable. Do not rename or overwrite old versions in a way that erases their identity.

### 4.4 Workflow versioning

Use SemVer for this reusable workflow:

- **MAJOR:** a change that breaks the expected workflow contract or requires adopters to change how they use it.
- **MINOR:** a backward-compatible addition, such as a new optional module or an expanded adoption rule.
- **PATCH:** a backward-compatible correction or clarification that does not materially change the workflow's behavior.

Preserve released versions as historical records. Publish a new version rather than silently changing the contents of an already released version. When a project adopts a newer workflow, record the version and any relevant changes to its development plan.

### 4.5 Maintenance documents and milestone documents

A **maintenance document** is the ongoing record of development. Update it after acceptance to identify the current accepted code version, source commit or path, test evidence, known issues, and next steps. It may also record failed candidates and their outcomes. Its version changes when the maintenance document itself changes meaningfully; it does not have to match the code version.

A **milestone document** captures a deliberate, reconciled state of the app at a user-defined milestone. Give it its own SemVer sequence, independent of code, maintenance, initial design, and workflow versions. It should identify the exact accepted versions it describes. Creating a milestone does not reset or replace the app's code-version sequence.

A milestone is a reference point, not a claim that the app can never change again and not a substitute for version control.

## 5. Core Development State Machine

Use the complete path for substantial features and new subsystems. For small fixes, use the lightweight path in Section 9 while retaining the essential checks.

### State definitions

- **S0 — Request or idea:** Understand the user's goal, constraints, priorities, and definition of success. Ask concise questions when needed.
- **S1 — Initial design:** Describe the intended app or feature, including goals, expected behavior, relevant data, dependencies, and scope. For an app adopting this workflow, identify the workflow version and applicable modules.
- **S2 — Design refinement:** Look for ambiguity, contradictions, failure cases, compatibility issues, persistence needs, and unintended consequences. Refine until the design is implementable.
- **S3 — Ready to implement:** Confirm important choices are resolved, acceptance checks are defined, the working baseline is known, and any needed user approval has been obtained.
- **S4 — Implementation:** Build a candidate from the agreed design, current maintenance knowledge, and last accepted code. Assign the candidate its own artifact version and preserve the baseline.
- **S5 — Source inspection:** Review changed files and diffs. Check data flow, architecture, security, compatibility, syntax, and available static checks.
- **S6 — Runtime and acceptance testing:** Run the candidate and perform acceptance and relevant regression tests in the actual runtime where possible. Record exact candidate version and results.
- **S7 — Acceptance gate:** Compare recorded results with the acceptance criteria. If a required check fails, move to S8. If required checks pass, proceed to S9.
- **S8 — Repair and iteration:** Compare the requirements, last accepted code, failed candidate, and observed failure. Decide whether the issue is in the design, implementation, or test assumptions. Preserve the failed candidate and evidence. Create a new version for the repair. If the design is inadequate, return to S2. Otherwise repair the candidate and return to S5.
- **S9 — Maintenance update:** Record the accepted code version, source reference, test evidence, differences from the design, and unresolved limitations. Update and independently version the maintenance document.
- **S10 — Accepted feature and next decision:** The feature is accepted for the agreed scope. Decide what to work on next or whether the app has reached its desired completion scope.
- **S11 — Milestone document:** When the user declares the app complete to the desired scope, establish the accepted code and documentation versions, create or update the independently versioned milestone document, and test whether it communicates the app well enough for reconstruction in a fresh session.

### Transition map

```text
S0 Request / idea
  -> S1 Initial design
  -> S2 Refine design
  -> S3 Ready to implement
  -> S4 Implement versioned candidate
  -> S5 Inspect source
  -> S6 Runtime + acceptance tests
  -> S7 Acceptance gate
       -> failed: S8 Preserve failure + repair as new version
            -> design flaw: S2
            -> implementation flaw: S4
            -> then S5 -> S6 -> S7
       -> passed: S9 Update maintenance document
            -> S10 Accept feature / choose next work
                 -> next feature: S0 or S1
                 -> desired completion declared: S11 Milestone document
```

### Transition requirements

- **S0 → S1:** the goal and relevant constraints are understood well enough to draft a design.
- **S1 → S2:** a draft design exists to review.
- **S2 → S3:** the design is specific enough to implement and has observable acceptance criteria.
- **S3 → S4:** the user has authorized implementation when approval is needed.
- **S4 → S5:** a candidate exists, has a clear version identity, and the prior accepted baseline remains recoverable.
- **S5 → S6:** no known blocker prevents meaningful testing, or remaining risks are explicitly understood. The AI must consult the maintenance document and use its existing test/check list as the starting verification plan.
- **S6 → S7:** the AI has executed all feasible required checks, recorded actual results against the exact candidate version, and explicitly marked unavailable checks. Merely writing tests or suggesting that a human run them does not satisfy this transition.
- **S7 → S8:** a required check fails, a regression is found, or a critical check remains unverified and is executable in the available environment.
- **S8 → S5:** a corrected candidate with a new version is ready for inspection. Return to S2 first if the design needs correction.
- **S7 → S9:** required checks pass and behavior matches the agreed scope.
- **S9 → S10:** maintenance notes accurately describe the accepted state and exact code version.
- **S10 → S11:** the user declares the app complete to their desired scope.
- **S11 → S0/S1:** future work begins after the milestone.

## 6. Design and Implementation Rules

For a feature of meaningful complexity, the design should cover:

1. **Goal:** what problem it solves.
2. **User flow:** how the user triggers and uses it.
3. **Behavior:** expected results and how ambiguous cases resolve.
4. **Data model:** data, ownership, relationships, defaults, and persistence.
5. **State changes:** what changes and what must remain unchanged.
6. **Compatibility:** interactions with existing features, saved data, imports, exports, and earlier versions.
7. **Failure behavior:** invalid input, cancellations, missing dependencies, interruptions, and recovery.
8. **Boundaries:** what is out of scope.
9. **Acceptance checks:** observable evidence of success.
10. **Risks and alternatives:** relevant trade-offs and reasonable options.

Implementation and recovery rules:

- Identify and preserve the last accepted version before changing code.
- Assign a distinct version to each candidate artifact. Never silently overwrite the baseline or reuse a version number for changed contents.
- Prefer small, coherent changes over unrelated rewrites.
- Do not mix unrequested features into a fix.
- Keep version-control history or backups that allow recovery.
- Use actual errors and reproduction steps instead of guessing.
- Compare the requirements, accepted baseline, candidate, and observed behavior when repairing a failure.
- Correct the source of the failure. If the requirement itself is wrong or ambiguous, update the design before coding again.
- Repeat inspection and relevant tests after every repair.
- Do not delete historical versions unless the user explicitly requests it and understands the consequences.
- Separate **artifact version** from **acceptance status**. A higher version is not automatically a better or accepted version.

## 7. AI-Owned Testing and Verification

Testing is an active responsibility of the AI doing the implementation, not a handoff for the human by default. The AI must run available checks, inspect their results, repair failures, and rerun affected checks before claiming acceptance.

### Use maintenance documents as the test inventory

Before changing an existing app, read its maintenance document and use documented behavior, acceptance criteria, known issues, compatibility requirements, and prior test results as the starting test inventory. Do not discard existing checks merely because they were originally written as instructions for a human.

For each relevant check:

1. Identify the expected behavior and what evidence would prove it.
2. Run an existing automated test if available.
3. If a check is manual but repeatable, add or improve an automated test when the project and available tools support it.
4. Use suitable runtime/UI automation for real user flows when available.
5. Execute the check, inspect actual output, and record the result.
6. Keep tests for existing accepted behavior as regression tests when practical.
7. If a check cannot be automated or executed in the current environment, mark it **BLOCKED / NOT RUN**, explain why, and identify the minimum human action needed. Never silently convert it into a pass.

### Required AI execution loop

For each implementation candidate, the AI should:

1. Identify the exact candidate version or commit and preserve the last accepted baseline.
2. Inspect the maintenance test inventory and the acceptance criteria in the design or milestone document.
3. Run applicable formatters, linters, type checks, unit tests, integration tests, builds, security/dependency checks, and runtime/acceptance tests available to it.
4. Inspect failures and logs. Fix the underlying cause, not merely the assertion or test reporting.
5. Rerun failed checks and relevant regression tests after each repair.
6. Report passed, failed, blocked, and not-run checks separately, with commands and evidence.
7. Stop feature expansion when a required check fails or critical behavior remains unverified. Continue repair, narrow the scope with explicit agreement, or ask for the one decision that blocks progress.
8. Update the latest test record and maintenance document from actual evidence, not intended or assumed results.

A check is **AI-verified** only when the AI actually executed it or inspected a trustworthy execution result for the exact candidate. A test file that exists, a plan, source review, or generated output is not execution evidence. A green CI run applies only to the commit and checks shown by that run.

The AI should do as much as its tools and environment permit. Human testing is reserved for checks the AI genuinely cannot perform, such as a required test on the user's device, physical hardware, an inaccessible account, or subjective experience that requires user judgment. Clearly state the boundary; do not routinely offload executable checks to the human.

### Test records and maintenance documents

Maintain a latest-test record when useful. It identifies the candidate version, environment, exact commands/checks, actual results, links to CI/logs, remaining gaps, and overall gate status. Preserve older runs in version-control history. Do not overwrite a failed run with a pass claim unless the repaired candidate was actually rerun.

The maintenance document retains the test inventory and accepted behavior; the test record summarizes the most recent run. Keep those roles distinct. The test record is evidence of execution, not a substitute for executable tests.

## 8. Evidence Labels

Use clear labels when recording project status:

- **Designed:** behavior is described but not implemented.
- **Implemented:** code exists, but testing may be incomplete.
- **Source checked:** relevant source was inspected and available static checks passed.
- **Runtime tested:** behavior was exercised in the actual runtime against named checks.
- **User-confirmed:** the user reports that it works in their environment.
- **Unverified:** adequate test evidence is not available.
- **Known issue:** a reproducible defect or unresolved limitation is recorded.
- **Candidate:** a version under evaluation that has not yet passed the acceptance gate.
- **Failed:** a candidate did not pass one or more required checks.
- **Accepted:** the version passed the required acceptance gate for its stated scope.
- **Superseded:** a newer version has replaced it for current use, while the old version remains part of history.

Do not treat these labels as interchangeable. Source inspection cannot establish every aspect of actual behavior. Features that depend on runtime conditions must be tested in the relevant runtime. Keep test evidence tied to the exact version tested.

## 9. Maintenance and Milestone Documents

### Maintenance document

After a candidate passes the acceptance gate, update and version the app's maintenance document with:

- current accepted app-code version and exact source path, commit, or other recoverable reference;
- implemented behavior and important design decisions;
- relevant architecture, data model, and compatibility notes;
- tests performed, their results, and evidence level;
- known limitations, bugs, and unverified areas;
- candidate versions that failed and concise outcomes when relevant to future work;
- next step and deferred features;
- concise history of meaningful maintenance-document changes;
- the adopted workflow version and a link to the reusable workflow.

The maintenance document describes the accepted implementation state, not an untested aspiration. Preserve useful history, but correct stale claims instead of copying them forward unchanged. Do not mark a candidate accepted until required checks pass. A maintenance update gets its own version when its contents change; it does not inherit the code version number.

### Milestone document

A milestone document is a deliberate milestone reference, not a replacement for version control and not a claim that the app can never change again.

When the user declares the app complete to the desired scope:

1. Identify the exact accepted code version and commit or equivalent source reference.
2. Bring the maintenance document up to date with actual behavior and test evidence.
3. Reconcile **the app's initial design document, the latest maintenance document, and the accepted code** into one coherent milestone specification.
4. Preserve links to the source documents and code so the origin of decisions remains traceable.
5. Distinguish implemented behavior from planned or deferred behavior. Resolve discrepancies rather than blindly copying conflicting statements.
6. Include goals, user experience, architecture, data model, important algorithms, dependencies, constraints, and acceptance tests as relevant.
7. Give the milestone document its own SemVer version, independent of app code and other documents. Identify the exact accepted versions it describes.
8. Test the milestone in a fresh LLM session without relying on hidden conversation context. Compare the resulting recreation against the accepted app using the same acceptance criteria.
9. Record important gaps and refine the milestone if necessary, using a new document version rather than silently overwriting a published version.

The reusable workflow guides this process; it is not an app-specific design source that must be merged into every app's milestone document. The milestone should record which workflow version was used where that context matters.

A successful reproduction test provides evidence that the milestone communicates the design well. It cannot guarantee identical results across models, tools, or environments.

## 10. Lightweight Use

For a small fix, the process may be brief:

`identify accepted baseline → read maintenance checks → clarify expected behavior → create versioned candidate → inspect → run checks → repair/retest → preserve evidence → update maintenance notes`

Even on the lightweight path, the AI runs available tests itself and does not treat an unexecuted check as passed.

For a new subsystem, significant design change, or high-risk feature, use the full design and refinement stages.

The state machine exists to prevent important reasoning, testing, and history from being skipped. It is not meant to force unnecessary paperwork or make the user learn process terminology before they can build something. Scale the amount of documentation to the work, but never sacrifice recoverability or truthful status.

## 11. Final Checklist

Before accepting a feature:

- [ ] Intended behavior is clear and approved where needed.
- [ ] The last accepted version is recoverable and unchanged.
- [ ] The candidate has a distinct, valid SemVer version.
- [ ] Acceptance checks are defined.
- [ ] The candidate was inspected.
- [ ] The maintenance document's relevant test inventory was consulted.
- [ ] The AI executed all feasible required checks and inspected actual results for the identified version.
- [ ] Manual checks were automated where practical, or explicitly marked blocked/not run with a reason.
- [ ] Failed checks were fixed in a new version and relevant regression tests rerun.
- [ ] Failed candidates and useful evidence remain traceable.
- [ ] Compatibility and persistence were checked where relevant.
- [ ] Maintenance documentation accurately records the accepted implementation, exact version, and evidence.
- [ ] Artifact versions are independent and their history is clear.
- [ ] The user decides whether to continue, defer work, or declare the app complete.

When revising the reusable workflow:

- [ ] The reason for the change and supporting evidence are recorded.
- [ ] The change is classified as core workflow or optional module.
- [ ] Compatibility with existing adopters is considered.
- [ ] The SemVer increment matches the impact of the change.
- [ ] The prior version remains available as historical context.

**Core invariants:** the workflow remains reusable across projects; each app's initial design identifies how it adopts the workflow; the maintenance document describes the accepted implementation; the AI executes and records all feasible required checks, code is accepted only after required checks pass, and unexecutable checks are explicitly blocked rather than silently delegated; every versioned artifact has its own independent SemVer history; failed candidates are not silently overwritten or treated as accepted; and the milestone document reconciles the app's initial design, maintenance knowledge, and accepted code.


---

## Current follow-up: responsive browser layouts (2026-12-27)

The existing design already describes responsive behavior: wide layouts may place conversation navigation and branch paths beside chat; narrow layouts should prioritize the conversation and expose path navigation through a compact control. It also describes mobile-friendly branch lists, breadcrumbs, and sibling navigation instead of requiring a large interactive graph.

**Clarification to the earlier platform scope:** mobile-native applications remain out of scope. Responsive support in the existing web application, including mobile browsers, is now an explicit follow-up.

Before changing layout code:

1. Inspect the current implementation to determine which responsive layouts and breakpoints already exist; do not assume the design notes are fully implemented.
2. Identify gaps at smaller desktop window sizes and mobile viewport widths.
3. Preserve the conversation-first narrow layout. Branch/path navigation must remain reachable without relying on a wide graph or permanently consuming the chat viewport.
4. Test representative narrow desktop, portrait mobile, and landscape mobile viewports. Check scrolling, overflow, text readability, message composition, branch navigation, dialogs/menus, and touch target usability.
5. Record what already worked, what changed, and the exact viewport/runtime checks performed. Do not describe mobile support as verified until it has been exercised in a browser.

This is a responsive web-layout task, not a request to build or package a native mobile app.
