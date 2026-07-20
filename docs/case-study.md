# AI Meeting Agent: From Conversation to Execution

**Sanitized Client Workflow**  
Keel Studio · Tatyane Soroudi, Founder

## Executive summary

A meeting is not complete when the summary is written. It is complete when decisions are visible, commitments have owners, open questions have a path forward, and approved work enters the system where the team already executes.

Keel Studio designed a meeting-to-execution workflow for a professional services and advisory firm. An AI Meeting Agent processes notes or transcripts, applies reusable skills, connects the conversation to structured business context, and prepares decisions, commitments, questions, and task drafts. A person reviews every extraction and explicitly approves task creation. Only then may internally owned commitments be written to the central Tasks database and related to their source meeting, company, and project.

The design demonstrates Keel’s core thesis: AI does not fix operational chaos; it amplifies it. Reliable participation requires a clear operating foundation—structured context, process logic, permissions, review points, and escalation paths.

All names and business details in this case study are synthetic. No measured results are claimed.

## Business problem

The firm’s client work generated decisions and obligations in recurring meetings, but execution depended on people translating unstructured notes into follow-up. Important details could live across meeting pages, messages, individual task lists, and memory. A generic meeting summary could improve recall while leaving the operating problem intact:

- Which statements were decisions rather than discussion?
- Which commitments belonged to the internal team, and which belonged to the client?
- Which internal commitments deserved tasks?
- Which company and project should each task be connected to?
- Who should resolve ambiguity before work is created?

The required system needed to improve the handoff without allowing AI to make unreviewed operational commitments.

## Before state

1. Notes captured the conversation but not always the execution model.
2. Decisions and follow-ups were distributed across pages and messages.
3. Ownership could be implied rather than explicit.
4. Client commitments could be mistaken for internal tasks.
5. Tasks could lose the meeting, company, or project context that explained them.
6. Review happened informally, with no durable state indicating whether a record was ready.

The issue was not a lack of information. It was the absence of a governed path from information to action.

## Workflow requirements

The workflow had to:

- accept meeting notes or transcripts from Notion AI, Granola, manual entry, or imports;
- connect meetings to companies, contacts, projects, and tasks;
- produce a meeting summary, decisions, internal commitments, client commitments, and open questions;
- distinguish statements supported by the source from interpretation;
- require review before operational writes;
- create tasks only from approved, internally owned commitments;
- write approved tasks to the central Tasks database;
- preserve traceability to meeting, company, and project;
- show lifecycle state through `Not Recorded`, `Needs Review`, and `Reviewed`;
- prevent duplicate creation with `Task Creation Approved`, `Tasks Created`, and `Processed At` controls;
- escalate ambiguous ownership, missing context, conflicting dates, and unsupported conclusions.

## Solution architecture

The system has five layers:

1. **Capture layer** — meeting notes or transcript plus source metadata.
2. **Context layer** — related company, contacts, project, and existing records.
3. **Reasoning layer** — the agent applies narrow, reusable skills to produce structured drafts.
4. **Control layer** — a reviewer checks evidence, edits outputs, resolves exceptions, and approves task creation.
5. **Execution layer** — approved internal commitments become linked records in the central Tasks database; follow-up is prepared from the reviewed record.

This separates understanding from authorization. The agent may prepare an operational write, but a person decides whether the write should occur.

## Agent role

The AI Meeting Agent is an operational role inside the meeting workflow. Its purpose is to convert source material into a reviewable execution brief. It is not the meeting owner, project manager, approver, or source of truth.

The agent uses nine reusable skills:

- Summarize Meeting
- Extract Decisions
- Identify Internal Commitments
- Identify Client Commitments
- Detect Open Questions
- Draft Tasks
- Connect Business Context
- Flag Ambiguity
- Prepare Follow-Up

The detailed operating contract is in [`agent-specification.md`](agent-specification.md).

## Human-versus-AI responsibilities

| Responsibility | AI agent | Human reviewer |
|---|---:|---:|
| Read notes and linked context | Yes | As needed |
| Draft a factual meeting summary | Yes | Validate/edit |
| Extract decisions and commitments | Draft | Confirm |
| Distinguish internal and client ownership | Propose | Resolve ambiguity |
| Connect company and project context | Propose existing matches | Confirm/change |
| Draft task titles and descriptions | Yes | Validate scope, owner, date |
| Approve task creation | No | Yes |
| Create tasks | Only after explicit approval | Authorizes and monitors |
| Invent missing owners, dates, or relationships | No | No; obtain clarification |
| Close open questions | No | Decide or assign follow-up |

## Workflow stages

### 1. Capture

A meeting record receives notes or a transcript and a source value. Processing remains `Not Recorded` until usable source content exists.

### 2. Validate context

The agent checks for a meeting date, company relation, likely project, participants, and sufficient source content. Missing or conflicting context is flagged, not silently filled.

### 3. Process

The agent applies its skills and writes structured draft fields: summary, decisions, Michael’s Commitments, Client Commitments, and Open Questions. Processing moves to `Needs Review`; `Processed At` records the processing timestamp.

### 4. Human review

A reviewer compares the structured output with the source, corrects errors, confirms ownership and relationships, and resolves or preserves ambiguity. When the record is accurate, Processing Status moves to `Reviewed`.

### 5. Approval

The reviewer selects which internally owned commitments should become tasks and checks `Task Creation Approved`. Client-owned commitments remain visible for follow-up but do not become internal tasks.

### 6. Task creation

An automation or bounded worker creates only the approved task drafts in the central Tasks database, with meeting, company, and project relations. It then checks `Tasks Created`. Duplicate execution is blocked when that field is already true.

### 7. Follow-up

The agent may prepare a follow-up draft from reviewed outputs. A person remains responsible for final wording, recipient selection, and sending.

## Knowledge and context architecture

The agent’s quality depends on the context it can retrieve and the authority of each source.

| Context | Purpose | Rule |
|---|---|---|
| Meeting notes/transcript | Primary evidence | Never contradict or embellish |
| Company relation | Commercial/account context | Use existing linked record only |
| Contact relations | Participant identity and role | Do not infer identity from first name alone |
| Project relation | Delivery context | Propose only when evidence supports the link |
| Existing tasks | Duplicate and dependency check | Read before drafting; do not alter without permission |
| Workflow fields | State and authorization | Treat approval and completion flags as hard gates |

Every extracted item should retain a source quote or concise evidence reference where practical. Context retrieval narrows interpretation; it does not authorize invention.

## Safeguards and governance

- **Evidence boundary:** output must be grounded in the source meeting or linked records.
- **Approval gate:** task creation requires `Reviewed` status and `Task Creation Approved = true`.
- **Ownership rule:** only internally owned commitments may become tasks.
- **Idempotency:** `Tasks Created = true` blocks duplicate runs.
- **Least privilege:** the processing agent may draft structured fields; the task worker may write only approved payloads to the Tasks database.
- **Relationship integrity:** tasks must link to the source meeting and, when confirmed, the company and project.
- **Visible uncertainty:** ambiguity is labeled with the issue and required reviewer action.
- **Audit fields:** source, processing status, processed timestamp, approval, and creation status preserve a review trail.
- **Confidentiality:** portfolio examples are synthetic; production access should be limited to authorized records and roles.
- **Failure containment:** partial task writes are reported explicitly and never represented as complete.

## Example input and output

The synthetic example follows Harbor & Field Advisory’s kickoff with Northstar Civic Labs. The notes include a confirmed decision, two internal commitments, two client commitments, and an unresolved reporting question.

The agent returns:

- a concise factual summary;
- the confirmed decision to pilot a weekly executive update;
- internal commitments to draft the template and schedule a review;
- client commitments to share baseline metrics and nominate a data owner;
- open questions about metric definitions and distribution;
- two draft tasks connected to the meeting, Northstar Civic Labs, and Project Meridian;
- ambiguity flags for the owner and due date that the source did not establish.

See [`../examples/sample-meeting-notes.md`](../examples/sample-meeting-notes.md), [`../examples/sample-agent-output.md`](../examples/sample-agent-output.md), and [`../examples/sample-tasks.json`](../examples/sample-tasks.json).

## Implementation approach

### Implemented workflow foundation reflected in this case study

- Meetings and Tasks databases with relations to company, contacts, and projects
- structured extraction fields for summary, commitments, decisions, and open questions
- processing status and timestamps
- human review and task-creation approval controls
- central task creation with source relationships
- support for Notion AI, Granola, Manual, and Imported meeting sources

### Recommended implementation sequence

1. Audit the live databases, property types, views, permissions, and existing task conventions.
2. Define the authoritative schema and lifecycle states.
3. Test each reusable skill against synthetic and sanitized historical meetings.
4. Implement the agent as a draft-only processor.
5. Add the reviewer interface and approval gate.
6. Implement idempotent task creation with relationship validation.
7. Pilot with a small user group and log corrections, exceptions, and failures.
8. Refine prompts, context retrieval, reviewer guidance, and monitoring based on evidence.

### Proposed enhancements—not represented as implemented

- confidence signals calibrated from reviewer corrections;
- automated reminders for records remaining in `Needs Review`;
- duplicate-task similarity checks across meetings;
- controlled follow-up drafting from reviewed records;
- operational reporting on review time, acceptance rate, and exception types;
- role-based approval routing for higher-risk accounts or workstreams.

## Expected business value

The workflow is designed to create:

- a consistent handoff from conversation to execution;
- clearer separation between decisions, internal work, and client obligations;
- stronger traceability from task back to meeting and business context;
- less manual reformatting of notes into task records;
- fewer missed or ownerless commitments;
- safer adoption through explicit human oversight;
- a reusable foundation for other operational agents and workers.

These are expected benefits, not measured results. Identifying hours saved, task acceptance rate, reduction in missed commitments, follow-up speed, or quality improvements requires production instrumentation and a comparison period. Keel would establish a baseline, track agent drafts and reviewer corrections, measure time-to-review and time-to-task, and report observed outcomes only after sufficient real-world use.

## What this demonstrates about Keel Studio

Keel helps growing teams become AI-first by building AI into the workflow—not beside it. The work begins with how decisions, responsibilities, context, and permissions actually operate. Then the right combination of people, agents, workers, skills, and automation is implemented around that foundation.

This case study is not a claim that one agent can run a client workflow autonomously. It is evidence that AI can participate responsibly when its role is specific, its context is structured, its authority is bounded, and people retain judgment where it matters.

