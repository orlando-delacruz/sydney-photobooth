# Sydney Photobooth project specification

**Status:** Local implementation complete and verified, including remediation of the whole-codebase
review findings and the approved Warm Frame redesign. The scope is now three services (1 December
2026). Owner approvals are recorded in
[APPROVALS.md](APPROVALS.md). Deployment is pending the EmailJS template reCAPTCHA secret,
Namecheap access and the live test. See [Release readiness](RELEASE-READINESS.md) and
[Deployment](DEPLOYMENT.md).

Sydney Photobooth is the client's third website. It is a single page where Sydney event customers can
compare photo booth options, see real event photos, and send an enquiry.

| Document | What it covers |
| --- | --- |
| [Product specification](REQUIREMENTS.md) | Scope, content, visitor behaviour, and acceptance criteria |
| [Architecture and technologies](ARCHITECTURE.md) | File structure, technology choices, external services, and decision record |
| [Frontend design](FRONTEND.md) | Page layout, colours, type, mobile behaviour, and accessibility |
| [Enquiry system](ENQUIRY.md) | Form fields, email flow, privacy, and failure handling |
| [Verification and release](VERIFICATION.md) | Test matrix, hosting checks, release approval, and recovery |
| [Implementation phases](implementation/README.md) | Tasks, dependencies, and exit checks for each phase |
| [Content and asset checklist](CONTENT-CHECKLIST.md) | Catalogue audit, inclusion groups, photo shortlist and pending claims |
| [Sydney EmailJS template](EMAILJS-TEMPLATE.md) | Field mapping, fixed recipient, reply address, reCAPTCHA and public configuration |
| [Verification results](VERIFICATION-RESULTS.md) | Actual local test results, fixes and production-only checks |
| [Release readiness](RELEASE-READINESS.md) | Current domain state, blockers, release steps and rollback |
| [Deployment](DEPLOYMENT.md) | GitHub Actions, Namecheap FTPS, secrets, first deploy and rollback |
| [Approvals](APPROVALS.md) | Written owner approvals, approved scope and remaining setup inputs |
| [Implementation review](review/implementation-review.md) | Active findings, remediation evidence and review history |
| [Design system](../DESIGN.md) | Warm Frame tokens, components, layout and accessibility rules |
| [Product context](../PRODUCT.md) | Audience, product truth, boundaries and success criteria |

## How to use these docs

Follow spec-driven development. Review the requirements first, then implement each phase against
its acceptance criteria. Record any change to the agreed behaviour in the relevant spec before
implementing it. Keep evidence of checks with the implementation handoff.

## Terms

| Term | Meaning here |
| --- | --- |
| Service | A type of photo booth experience the client offers |
| Package | A published offer with a price, duration, and inclusions |
| Enquiry | A request for availability or a quote |
| Section link | A link that jumps to a named part of the same page |
| Static site | Website files served directly by the host. The visitor's browser sends the enquiry through EmailJS. |
