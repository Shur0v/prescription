# Prescribe.site

## Doctor and patient workspace

The single-admin preview uses a PostgreSQL-backed session and encrypted workspace storage. See [deployment and local setup](DEPLOYMENT.md) for the temporary account, database and optional isolated BloodNet connection.

- `/dashboard`: practice overview, calculated statistics, activity chart, recent work, global search, and activity feed.
- `/dashboard/prescriptions/new`: prescription writing with patient ID lookup, medicine rows, clinical notes, advice/follow-up, draft recovery, live preview, Save & Print, and downloadable PDF.
- `/dashboard/prescriptions`: searchable/sortable/paginated library with draft/saved filters, sharing, duplication, and deletion.
- `/dashboard/templates`: four layouts, hospital/doctor headers, logo upload, colors, typography, sizes, margins, A4/Letter, alignment, sections/order, signature, border, watermark, and footer customization.
- `/dashboard/patients`: patient directory, new profiles, history, and portal preview.
- `/dashboard/analytics`: lifetime counts, activity ranges, monthly totals, follow-ups, and CSV export.
- `/dashboard/settings`: professional profile, preferences, JSON backup, and confirmed demo reset.
- `/patient`: shared prescriptions, PDF download/print, and the patient's four-digit ID. Open this synthetic portal view from the signed-in preview.

Saved prescriptions retain their own template/profile snapshots. Template changes apply to new documents. Private notes never enter patient documents, PDFs, or print views. The workspace uses fictional data. The BloodNet connection sends synthetic prescriptions to the configured isolated test patient. BloodNet processes the delivery email. Live physician and patient authentication is a separate rollout.

The complete step-by-step implementation map and future backend boundary are in [FRONTEND-PLAN.md](FRONTEND-PLAN.md). The expanded outpatient feature audit is in [DOCTOR-WORKFLOW-AUDIT.md](DOCTOR-WORKFLOW-AUDIT.md).

The expanded workspace adds appointments and queue management, clinic availability and time-zone conflict detection, patient charts and observation trends, allergies and health history, medicine favorites and reusable writing snippets, investigations and manually recorded results, clinical documents and attachments, follow-up tasks, invoices and payment history, local portal conversations, multiple clinics, a staff directory, searchable activity, and validated backup restoration. Patient profiles also receive explicitly shared documents, results and invoices, and can request appointments or reply to portal messages. Preview workspace records persist in the database. Appointments, payments, invitations and patient portal messaging are synthetic preview workflows.

Workspace code is in `src/components/workspace/`, with data models in `src/lib/workspace.ts` and client PDF export in `src/lib/prescription-pdf.ts`.


## Adjustable workspace

The prescription writer and template editor support draggable split widths, focus modes, per-section minimize/restore, vertical resizing, enlarge/fit controls, and layout reset. The sidebar width can also be dragged or adjusted with arrow keys. Layout preferences persist in this browser; reset does not alter clinical content. Smooth transitions honor reduced-motion settings, and mobile layouts use write/preview tabs.

## Run

Requires Node.js 20.9 or later.

```sh
npm install
npm run dev
```

Open http://127.0.0.1:3100 after completing the local setup in [DEPLOYMENT.md](DEPLOYMENT.md).

```sh
npm run build
npm start
```

## Branding

The landing page, sign-in dialog, dashboard and patient portal use the shared Prescribe wordmark. The note icon doubles as the browser favicon. The Inter wordmark font is bundled locally with its license.

## Newsletter

`POST /api/newsletter` validates email addresses and saves subscriptions to `data/newsletter.ndjson` on the Next.js server. It does not send newsletters or confirmation emails.

For deployment, use a persistent writable server directory via `NEWSLETTER_DATA_DIR`, or replace the storage in `src/app/api/newsletter/route.ts` with your database/email provider. Serverless temporary filesystems do not provide durable subscription storage. Keep collected addresses private. Nothing in `data` is exposed as a public asset.

## Edit

- `src/components/prescribe-landing.tsx` contains the landing page and preview entry points.
- `src/components/brand.tsx` renders the shared wordmark and note icon from `src/app/icon.svg`.
- `src/app/globals.css` contains the theme and locally hosted font declarations.

## Verification

```sh
npm run build
npm run typecheck
```

See [deployment and local setup](DEPLOYMENT.md) for verifying the preview account, database and synthetic BloodNet delivery.
