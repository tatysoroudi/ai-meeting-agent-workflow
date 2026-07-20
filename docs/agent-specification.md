# AI Meeting Agent — Operational Specification

**Classification:** Human-in-the-loop operational agent  
**Portfolio label:** Sanitized Client Workflow

## Purpose

Convert meeting notes or transcripts into a structured, evidence-grounded execution brief that a person can review and approve. The agent supports understanding and preparation; it does not own decisions or authorization.

## Trigger

Run when all of the following are true:

- a meeting record contains notes or a transcript;
- `Processing Status = Not Recorded`, or a reviewer explicitly requests reprocessing;
- the record is within the agent’s permitted workspace scope;
- `Tasks Created` is not used to justify overwriting prior outputs.

## Required context

- meeting title and date;
- notes or transcript;
- source: `Notion AI`, `Granola`, `Manual`, or `Imported`;
- linked company, contacts, and project when available;
- existing structured fields and linked tasks;
- current processing, approval, and creation states;
- internal team identity, including whether “Michael” refers to an authorized internal owner.

If essential context is missing, continue only with safe extraction and flag the missing item.

## Inputs

| Input | Required | Notes |
|---|---:|---|
| Meeting notes/transcript | Yes | Primary evidence |
| Meeting metadata | Yes | Title, date, source |
| Company relation | Preferred | Must reference an existing record |
| Contact relations | Preferred | Used for identity and role context |
| Project relation | Preferred | Must be confirmed before task creation |
| Existing tasks | Preferred | Used for duplicate awareness |
| Reviewer instructions | Optional | May narrow scope; cannot remove safeguards |

## Outputs

- factual meeting summary;
- decisions;
- Michael’s Commitments / internal commitments;
- client commitments;
- open questions;
- task drafts for eligible internal commitments;
- proposed company and project connections;
- ambiguity and exception flags;
- optional follow-up draft after review;
- processing metadata: status and timestamp.

Each structured item should include evidence, owner status, and confidence language when uncertainty affects action.

## Reusable skills

1. [`summarize-meeting.md`](../skills/summarize-meeting.md)
2. [`extract-decisions.md`](../skills/extract-decisions.md)
3. [`identify-internal-commitments.md`](../skills/identify-internal-commitments.md)
4. [`identify-client-commitments.md`](../skills/identify-client-commitments.md)
5. [`detect-open-questions.md`](../skills/detect-open-questions.md)
6. [`draft-tasks.md`](../skills/draft-tasks.md)
7. [`connect-business-context.md`](../skills/connect-business-context.md)
8. [`flag-ambiguity.md`](../skills/flag-ambiguity.md)
9. [`prepare-follow-up.md`](../skills/prepare-follow-up.md)

## Actions it may take

- read permitted meeting and linked business records;
- draft or update structured fields on the source meeting;
- change Processing Status from `Not Recorded` to `Needs Review` after successful processing;
- set `Processed At` after a complete draft is written;
- propose existing company, contact, and project relations;
- create task payloads in a staging output;
- after all approval preconditions pass, hand approved payloads to a restricted task-creation worker;
- prepare follow-up copy from reviewed fields.

## Actions it may not take

- approve its own extraction or task drafts;
- set `Task Creation Approved`;
- create tasks before explicit human approval;
- turn client-owned commitments into internal tasks;
- invent owners, deadlines, decisions, relationships, or source facts;
- create new company, contact, or project records to resolve a match;
- silently overwrite reviewer edits;
- mark `Tasks Created` true unless every intended write is verified;
- send external follow-up without separate human authorization;
- access records outside its defined scope.

## Human approval requirements

Task creation is permitted only when:

1. `Processing Status = Reviewed`;
2. `Task Creation Approved = true`;
3. the selected commitment is internally owned;
4. the task title and scope are confirmed;
5. required meeting relation is present;
6. company and project relations are confirmed when applicable;
7. unresolved ambiguity does not affect ownership, scope, or authorization;
8. `Tasks Created = false`.

The reviewer may approve some task drafts and reject or defer others.

## Escalation conditions

Set `Needs Review` and describe the required action when:

- ownership is unclear or multiple people could be responsible;
- a deadline is absent, relative, or conflicting;
- statements conflict across the notes and linked context;
- a referenced company, contact, or project has no confident existing match;
- a commitment depends on an unresolved decision;
- the notes appear incomplete or corrupted;
- the requested action exceeds the agent’s permissions;
- a proposed task appears to duplicate existing work;
- the meeting includes sensitive legal, financial, personnel, or contractual judgment;
- processing or task creation completes only partially.

## Error handling

| Failure | Response |
|---|---|
| Missing source content | Leave `Not Recorded`; report what is required |
| Unsupported field/value | Do not coerce; report schema mismatch |
| Context lookup failure | Process source-only fields; flag relations for review |
| Ambiguous extraction | Preserve alternatives or uncertainty; do not choose silently |
| Task write failure | Stop further writes when safe; report completed and failed items |
| Duplicate-run risk | Do not write; surface `Tasks Created` or existing task evidence |
| Agent output validation failure | Do not update structured fields; preserve source and log error |

Errors must be visible and actionable. The system must never represent partial processing as reviewed or complete.

## Success criteria

- every output is traceable to source evidence;
- decisions, internal commitments, client commitments, and open questions are correctly separated;
- every created task originated from a reviewed, approved internal commitment;
- no duplicate task creation occurs on rerun;
- task relationships preserve meeting and confirmed business context;
- reviewers can understand and correct the output without reading implementation logic;
- exceptions are surfaced with a clear next action;
- measured acceptance, correction, and time metrics can be collected in production.

