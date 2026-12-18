# Doctor workflow audit and implemented feature map

## Scope and research

This audit covers a general outpatient doctor's frontend, from organizing the day through reviewing a patient's history, writing a prescription, sharing records, and managing practice administration. It keeps the original landing page and the existing black/white/yellow design language.

The workflow categories were cross-checked against [HL7's clinical, administrative, and workflow modules](https://fhir.hl7.org/fhir/modules.html), [HL7 ServiceRequest workflows for investigations and referrals](https://fhir.hl7.org/fhir/servicerequest.html), and [HealthIT.gov's description of longitudinal EHR information](https://healthit.gov/health-it-basics/benefits-ehrs/). These are references for the feature audit; this prototype does not claim FHIR conformance, certification, or clinical decision support.

## Step 1 — Audit the original workspace

The original frontend already offered login/registration, prescription writing, draft recovery, template editing, a patient directory, a simple patient portal, analytics, settings, and PDF/print output.

The main gaps were daily scheduling, patient history beyond demographics, reusable clinician tools, investigation tracking, referrals/documents, follow-up task management, a billing ledger, local portal communication, clinic availability, staff planning, a complete change history, and backup restore.

## Step 2 — Organize navigation and attention

Implemented three navigation groups rather than a single unstructured feature list:

| Group | Workspaces |
|---|---|
| Your day | Overview, appointments/queue, tasks/follow-ups, communication |
| Clinical workspace | Prescriptions, patient charts, prescription editor, clinical history, clinical toolkit, investigations, referrals/documents |
| Practice management | Invoices/payments, clinics/availability, practice team, insights, activity history, data/feature map, settings |

The desktop sidebar keeps branding, the prescription action, and the profile in place while the navigation scrolls. Mobile retains a compact header, a scrollable navigation rail, and a full menu dialog. Global search finds prescription records, patients, practice-record titles, and workspaces. The activity dialog exposes pending patient requests, unread local patient messages, results awaiting review, and tasks due.

## Step 3 — Daily appointments and queue

Implemented at `/dashboard/appointments`:

- Create/edit/search/filter/export/delete visits.
- Weekly date strip, previous/next week, Today, day filter, list and active queue views.
- Patient, clinic, date, local start time, duration, visit type, optional meeting link, and internal notes.
- Requested, scheduled, waiting, in-consultation, completed, cancelled, and no-show states.
- Check-in, call patient, complete visit, and direct prescription handoff.
- Clinic opening hours, working days, blocked dates, positive duration, valid time-zone handling, and overlapping visits checked before scheduling.
- Cross-clinic conflict checks compare actual timestamps, including different time zones. Nonexistent daylight-saving local times are rejected. Unconfirmed requests do not reserve a time slot.
- Saving a prescription linked to an appointment completes that visit.

## Step 4 — Complete patient charts

Implemented at `/dashboard/patients/[four-digit-id]`:

- Editable demographics, date of birth, contact details, blood group as recorded, address, emergency contact, and consent notes.
- Existing prescription snapshots remain historical copies when demographics change.
- Timeline joining prescriptions, visits, history, investigations, documents, tasks, and invoices.
- Direct booking, prescription, message, investigation, portal-preview, and history actions.
- Chart export and recorded-allergy context.
- Dated numeric observations plotted only when their title and unit match; separate units remain separate series.

## Step 5 — Clinician-entered clinical history

Implemented at `/dashboard/health`:

- Allergy records and recorded reactions/severity.
- Conditions, medical/surgical/family/social history.
- Immunization records and numeric observations.
- Active/resolved/historical/entered-in-error states and source notes.
- Search, patient filter, date/status filters, editing, export, and removal.
- Active allergy entries are shown in patient charts and the prescription editor for clinician review.

No drug-interaction checking, allergy matching against medication names, clinical interpretation, or treatment recommendation is presented as available.

## Step 6 — Faster prescription writing

Implemented in the existing editor and `/dashboard/library`:

- Personal medicine favorites with clinician-entered dose, frequency, duration, and instructions.
- Complaint, diagnosis, advice, and consultation-note snippets.
- Search and apply an entry while writing, or open a new prescription from an entry.
- Copy medicine rows from a previous saved prescription with explicit review confirmation.
- Patient-chart and investigation shortcuts beside the editor.
- Recovery entries scoped by account and patient/appointment/favorite context to prevent an unrelated unfinished draft replacing a prefilled visit.
- Existing PDF, print, patient-ID sharing, template snapshots, private notes, and draft recovery continue to work.

## Step 7 — Investigations and review

Implemented at `/dashboard/investigations`:

- Clinician-entered lab, imaging, and other investigation requests.
- Provider, clinical question, priority, manually entered result, and private review notes.
- Ordered, sample-collected, result-available, reviewed, and cancelled states.
- Result-review action and attention-feed integration.
- Optional PDF/PNG/JPG/text attachments, capped at 750 KB each for browser storage.
- Explicit local patient sharing and a downloadable document PDF.

## Step 8 — Referrals and patient documents

Implemented at `/dashboard/documents`:

- Referral letters, visit summaries, medical certificates, patient instructions, consent notes, and custom documents.
- Recipient, clinician-authored content, draft/final/archive states, attachments, and private internal notes.
- Final shared documents appear in the matching patient portal; drafts do not.
- Public document PDF and attachment downloads exclude internal fields.
- New practice records keep the doctor's header snapshot used when saved.

## Step 9 — Tasks and follow-ups

Implemented at `/dashboard/tasks`:

- General, patient follow-up, result review, prescription review, and administrative tasks.
- Due date, optional patient link, priority, assignee, notes, open/in-progress/completed/cancelled states.
- Due/overdue summaries and one-click completion.
- Saving a prescription with a follow-up date creates or updates its linked task without duplicating it.
- Due tasks surface on the overview and in the attention feed.

## Step 10 — Invoice and payment ledger

Implemented at `/dashboard/billing`:

- Patient-linked invoices, currency, due date, notes, and line items.
- Add/remove items; quantity/rate calculations, percentage discount and tax, total, paid amount, and remaining balance.
- Unpaid, part-paid, paid, and voided states.
- Partial/full payments recorded with a method, timestamp, amount, and local payment history.
- Invalid quantities/rates, out-of-range percentages, and overpayments rejected.
- Downloadable invoice/payment record and optional local patient sharing.

This is arithmetic and record keeping, not tax guidance, a payment processor, or live financial settlement.

## Step 11 — Communication and patient self-service

Implemented at `/dashboard/messages` and `/patient`:

- Doctor-authored local portal messages, drafts, publication, patient replies, and explicit local read status.
- Email/SMS composition and a clearly labelled simulated-send action; no external message is sent.
- Patient appointment requests, visible to the doctor as Requested; these are not automatically confirmed bookings.
- Patient-side cancellation of requested/scheduled local visits.
- Patient access to shared investigations, final documents, invoices, and attachments, alongside existing prescription copies.
- Private clinical/review/document notes remain absent from portal views and public document exports.

## Step 12 — Practice administration

Implemented at `/dashboard/clinics`, `/dashboard/team`, `/dashboard/activity`, and `/dashboard/tools`:

- Multiple clinics: address, phone, time zone, opening/closing time, working days, unavailable dates, reference fee, and slot length.
- Inactive clinics cannot accept bookings. Clinics with open appointments cannot be removed until those visits are reassigned/closed.
- Local staff directory with role, contact details, responsibilities, active/inactive/invitation-demo states. This plans access; it does not enforce real permissions or issue invitations.
- Change history for record actions, prescriptions, patients, profile/template/preferences changes, and demo sign-in/out.
- History search, area filter, pagination, and export. Local browser activity is not tamper-proof auditing.
- Full JSON backup, structurally validated import, replacement preview, explicit restore confirmation, preservation of the active sign-in, and storage failure handling.
- Additive migration introduces new collections without replacing existing prescriptions, patients, or templates.
- An in-app feature map links every practice workspace.

## Step 13 — Design and validation

All new areas reuse the current rounded white panels, black gutters, yellow actions, font family, pill labels, typography rhythm, and dialog controls. Tables wrap to stacked rows, forms use responsive columns, and long user text can wrap within the workspace. Controls include labels, keyboard focus, validation, empty states, and local success/error feedback.

Validation covers the original landing regression suite, new cross-workspace flows, file sharing/privacy, invoice calculations/payment history, data restoration/migration, time-zone conflicts, draft-context isolation, patient observation units, and mobile/tablet/desktop layout. Browser captures are saved under `artifacts/expanded-*`.

## Adjustable consultation workspace

The prescription writer and template editor have saved split layouts. Drag the vertical divider to resize either side, use its arrow keys for precise adjustments, or double-click to balance the split. Focus controls expand either side to the available width, with a reset action to restore the default workspace and section sizes.

Clinical context, patient details, clinical notes, medicines, advice/follow-up, document preview, and template settings can be minimized/restored or enlarged. Each section has a bottom resize grip with keyboard support, plus a fit-content control. Minimizing preserves mounted inputs and their values; validation reopens patient details when required. Panel heights, minimized states and widths persist in this browser independently of prescription content.

The sidebar also supports dragging its edge (200–340px), keyboard resizing, double-click reset, and its existing collapse control. Layout changes use eased transitions; direct dragging follows the pointer immediately. Reduced-motion preferences disable these transitions. Smaller screens use write/preview tabs and retain section controls, without requiring a narrow side-by-side layout.

On desktop, the consultation columns share a bounded height and scroll independently, so the preview and writer end together without a large empty gutter below either side. The white prescription sheet is centered on a subtly hatched gray artboard with a shadow and paper dimensions. The desktop writer preview fits the complete sheet within its panel; mobile previews fit the available width. The surrounding artboard is preview-only and does not enter the printed or exported prescription.

## Integration boundary

The earlier frontend-only constraint remains in effect. Real authentication/authorization, cross-device records, secure medical storage, e-prescribing to pharmacies, pharmacy stock feeds, insurance claims, laboratory interfaces, video calling infrastructure, external messages, payment gateways, certified clinical decision support, and compliance-grade auditing require later backend/integration work. The interface does not pretend that these external services are active. The existing landing-page newsletter endpoint remains separate and unchanged.

Specialty-specific inpatient, surgical, dental, imaging-viewer, inventory, and hospital-wide administration workflows are outside this general outpatient workspace audit. The implemented feature map is explicit so a broad “everything” request does not turn into hidden or nonfunctional controls.
