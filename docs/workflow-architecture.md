# Workflow Architecture

## System boundary

The workflow begins when usable meeting content enters a Meetings record and ends when reviewed outputs are either converted into connected tasks or retained as decisions, client commitments, and open questions. External communication remains outside the automatic boundary unless separately approved.

## End-to-end flow

```mermaid
flowchart LR
    N[Notes or transcript] --> V[Validate source and context]
    V --> A[AI Meeting Agent]
    A --> S[Structured draft]
    S --> H{Human review}
    H -->|Corrections needed| A
    H -->|Reviewed| G{Task creation approved?}
    G -->|No| R[Retain reviewed intelligence]
    G -->|Yes| W[Restricted task worker]
    W --> T[Central Tasks database]
    T --> F[Prepare follow-up]
```

## Lifecycle state machine

```mermaid
stateDiagram-v2
    [*] --> NotRecorded
    NotRecorded --> NeedsReview: source processed
    NeedsReview --> NeedsReview: agent rerun or reviewer edits
    NeedsReview --> Reviewed: human confirms extraction
    Reviewed --> NeedsReview: material source change
    Reviewed --> TasksCreated: approval true + worker verifies writes
```

`Task Creation Approved` and `Tasks Created` are separate controls. Approval authorizes a future action; creation records that the authorized action completed.

## Core records and relationships

```mermaid
erDiagram
    MEETING }o--|| COMPANY : relates_to
    MEETING }o--o{ CONTACT : includes
    MEETING }o--o| PROJECT : concerns
    MEETING ||--o{ TASK : originates
    TASK }o--|| COMPANY : supports
    TASK }o--o| PROJECT : advances
```

### Meeting fields

| Field | Purpose |
|---|---|
| Notes / Transcript | Primary source content |
| Summary | Agent-drafted factual overview |
| Decisions | Confirmed choices made in the meeting |
| Michael’s Commitments | Internally owned commitments |
| Client Commitments | Externally owned commitments |
| Open Questions | Unresolved items requiring an answer or owner |
| Processing Status | `Not Recorded` → `Needs Review` → `Reviewed` |
| Task Creation Approved | Human authorization gate |
| Tasks Created | Idempotency and completion control |
| Processed At | Processing audit timestamp |
| Company | Business context relation |
| Source | `Notion AI`, `Granola`, `Manual`, or `Imported` |

### Task minimum payload

- title;
- description or acceptance condition;
- internal owner if confirmed;
- due date if explicit or reviewer-confirmed;
- status according to central task conventions;
- source meeting relation;
- company relation when confirmed;
- project relation when confirmed;
- source commitment identifier for traceability.

## Separation of responsibilities

### Processing agent

Reads source and context, applies skills, drafts structured outputs, and flags exceptions. It has no approval authority.

### Human reviewer

Validates meaning, resolves ambiguity, confirms relations and ownership, selects eligible task drafts, and grants approval.

### Task-creation worker

A narrow triggered responsibility. It checks hard preconditions, writes approved payloads, verifies created records, and records completion. It does not reinterpret the meeting.

### Automation

Moves data or triggers bounded work when explicit state conditions are met. It should not substitute for ambiguous judgment.

## Control logic

```text
IF Processing Status != Reviewed: stop
IF Task Creation Approved != true: stop
IF Tasks Created == true: stop as duplicate risk
FOR EACH selected draft:
  IF ownership != internal: skip and report
  IF required source relation is missing: stop item and report
  CREATE task with confirmed relations
VERIFY all intended tasks
IF all verified: set Tasks Created = true
ELSE: preserve false and report partial state
```

## Safeguard matrix

| Risk | Control | Owner |
|---|---|---|
| Fabricated details | Evidence-grounded extraction and reviewer check | Agent + reviewer |
| Wrong owner | Separate internal/client skills; ambiguity flag | Reviewer |
| Premature execution | Reviewed status plus approval checkbox | Reviewer |
| Duplicate tasks | Existing-task read plus `Tasks Created` gate | Worker |
| Lost context | Required source meeting relation; confirmed company/project links | Worker |
| Silent partial failure | Verification before completion flag | Worker |
| Stale output after notes change | Return record to `Needs Review` | Automation/reviewer |
| Confidentiality exposure | Record-level permissions and synthetic portfolio data | System owner |

## Production measurement plan

Before launch, capture a baseline for time spent converting meetings into tasks, time to follow-up, missed commitments, and task correction rate. During the pilot, log:

- number of processed meetings;
- percentage reviewed without material correction;
- corrections by category;
- proposed vs. approved tasks;
- duplicate or failed writes;
- time from meeting end to review and task creation;
- reviewer time per meeting.

These measures can establish actual business value. Until they exist, benefits remain hypotheses rather than results.

