# AI Meeting Agent: From Conversation to Execution

**Sanitized Client Workflow · Keel Studio portfolio case study**

A bounded, human-in-the-loop meeting agent for a professional services firm. The system turns notes or transcripts into structured decisions, commitments, open questions, and draft tasks. Nothing reaches the central Tasks database until a person reviews the extraction and explicitly approves task creation.

## Why this project exists

Meeting summaries are easy to generate. Reliable execution is harder. An AI actor needs structured business context, explicit process logic, defined inputs and outputs, permissions, review points, and escalation paths. This repository documents that operating system—not simply a workspace or prompt.

## Repository guide

- [`docs/case-study.md`](docs/case-study.md) — full portfolio case study
- [`docs/agent-specification.md`](docs/agent-specification.md) — operational contract for the agent
- [`docs/workflow-architecture.md`](docs/workflow-architecture.md) — stages, data model, states, and safeguards
- [`docs/upwork-portfolio-entry.md`](docs/upwork-portfolio-entry.md) — concise marketplace listing
- [`docs/demo-script.md`](docs/demo-script.md) — 2–3 minute walkthrough
- [`examples/sample-meeting-notes.md`](examples/sample-meeting-notes.md) — synthetic meeting input
- [`examples/sample-agent-output.md`](examples/sample-agent-output.md) — reviewed structured output
- [`examples/sample-tasks.json`](examples/sample-tasks.json) — approved task payloads
- [`prompts/meeting-agent-instructions.md`](prompts/meeting-agent-instructions.md) — implementation-ready agent instructions
- [`skills/`](skills) — one reusable instruction module per skill
- [`visuals/source/`](visuals/source) — editable SVG artwork
- [`visuals/png/`](visuals/png) — 1600 × 1200 PNG exports

To regenerate the PNGs in a local clone, run `npm install` followed by `npm run render:visuals`.

## Workflow at a glance

```mermaid
flowchart LR
    A[Meeting notes or transcript] --> B[Agent processing]
    B --> C[Structured draft]
    C --> D{Human review}
    D -->|Revise| B
    D -->|Approve task creation| E[Central Tasks database]
    E --> F[Connected follow-up]
```

The agent may summarize, classify, draft, connect context, and flag ambiguity. It may not invent facts, approve its own output, create unapproved tasks, assign client-owned work internally, or silently resolve uncertain relationships.

## Existing implementation vs. proposed enhancements

The documented baseline reflects the implemented workflow requirements supplied for this case study: linked Meetings and Tasks records, structured extraction fields, review states, and a task-creation approval gate. Production measurements, confidence scoring, automated reminders, retrieval improvements, and analytics are described only as proposed enhancements. They are not represented as shipped outcomes.

## Assumptions and confidentiality

- All companies, people, dates, notes, and task content are synthetic.
- The portfolio package deliberately omits client-identifying information.
- No production analytics were provided; time savings and business outcomes require live measurement.
- No separate Keel Studio brand files were present in the source folder. The visual system uses the brief’s onyx, parchment, linen, dust, cinnamon, and blue direction with an editorial serif accent.

## License

Copyright © 2026 Keel Studio. This repository is public for portfolio and educational reference, but the documentation, prompts, skills, visual assets, brand materials, and implementation materials are not licensed for reuse or commercial distribution. See [`LICENSE`](LICENSE).
