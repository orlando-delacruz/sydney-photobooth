# Implementation phases

Follow the phases in order and check each exit condition before moving on.

**Local status (29 November 2026):** Phases 1–4 are complete with recorded results in
[../VERIFICATION-RESULTS.md](../VERIFICATION-RESULTS.md), including remediation of the whole-codebase
review findings and the approved Warm Frame redesign. Phase 5 is blocked on written production
approval, confirmed Namecheap hosting access, the Sydney EmailJS template/inbox, photo permission and
privacy approval.
See [../RELEASE-READINESS.md](../RELEASE-READINESS.md) and
[../review/implementation-review.md](../review/implementation-review.md).

| Phase | Deliverable | Requirements |
| --- | --- | --- |
| [1. Content and assets](phase-01-content-and-assets.md) | Checked catalogue and approved image shortlist | R2, R3 |
| [2. One-page build](phase-02-one-page-build.md) | Complete local page and responsive design | R1, R2, R3, R5 |
| [3. Enquiry and EmailJS](phase-03-enquiry-and-emailjs.md) | Tested form and Sydney delivery setup | R4, R5 |
| [4. Local verification](phase-04-local-verification.md) | Recorded results and review-ready preview | R1–R5 |
| [5. Namecheap release](phase-05-namecheap-release.md) | Approved publication, secure domain, and confirmed delivery | R6 |

Use the [product specification](../REQUIREMENTS.md) as the acceptance checklist and the [verification plan](../VERIFICATION.md) to record outcomes. Keep all edits in the Sydney project. Bring unresolved business details to the owner when they affect copy, fees, coverage, privacy, or release.

## Sydney local SEO (`sydney-local-seo`)

Help people planning events in Blacktown and across Sydney find the existing one-page site, compare the three approved services and ask for a quote.

| Phase | Work | Exit check |
| --- | --- | --- |
| 1. Baseline | Check the live homepage, redirects, crawling rules and sitemap. In Search Console, check indexing and record homepage impressions and clicks for Sydney and Blacktown queries when data is available. | Record the public checks and any Google account access gap. |
| 2. Local relevance | Update the homepage search description and existing travel FAQ. Match the FAQ in the search engine data. Keep the venue-based quote process and use the approved coverage wording. | The public copy and search engine data agree. The catalogue, form and one-page structure still work. |
| 3. Local visibility and measurement | Check for an existing Google Business Profile with the owner. Use verified business details and approved service areas. Review search clicks and genuine enquiries before expanding content with client-approved event examples or venue details. | Record the available baseline and any profile or content dependencies. Use it to decide what to improve next. |
| 4. Release | Run local tests and the live enquiry configuration check. Release through the existing GitHub Actions workflow. Verify the live page, sitemap and enquiry form, then request Google to read the updated page when property access is available. | Record the deployment run, live checks and Search Console outcome in [verification results](../VERIFICATION-RESULTS.md). |

