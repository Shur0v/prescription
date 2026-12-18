# DOCTORS frontend: implementation map

## 1. Preserve the existing landing page

Keep the complete existing page, its content, responsive breakpoints, typography, colors, imagery, sections, carousels, menu, and footer. Only the two top call-to-action labels and their click destinations change:

- **Hire us → Login** opens the login dialog.
- **Get started → Register** opens the registration dialog.

The original responsive visibility of the header button is retained. On small screens, Register also provides a Login switch.

## 2. Enter the practice

Login and registration use native accessible dialogs with the same black, white, yellow, rounded-panel language. Choose Doctor or Patient. Any nonempty identifier and password works; registration also accepts a display name. No password is persisted, no verification occurs, and no server authentication is introduced. Returning demo identities retain their local account-created date.

## 3. Doctor overview — `/dashboard`

- Personalized welcome and a prominent new-prescription action.
- Saved prescription, unique patient, sharing, and draft counts, computed from records.
- Activity chart with 7/30/90-day ranges and accessible data labels.
- Saved/draft distribution, recent records, and shortcuts.
- Search across names, patient IDs, diagnoses, and prescription numbers (`Ctrl/Cmd+K`).
- Recent activity, profile, logout, responsive navigation, and `N` shortcut for a prescription.
- Fictional sample records are identified as demo content.

## 4. Daily writing — `/dashboard/prescriptions/new`

1. Enter patient details, an optional four-digit patient ID, and the prescription date.
2. An existing patient ID fills the known details. A new ID can create a local patient profile when saved.
3. Add complaints, diagnosis, and optional vitals.
4. Add/remove medicine rows with name, dose, frequency, duration, and instructions. The app does not recommend medication or clinical treatment.
5. Write patient advice and an optional follow-up date.
6. Keep private notes separate; these never appear in the patient document or PDF.
7. Choose a saved template and inspect the live preview. Mobile provides Write/Preview tabs.
8. Save a draft, save the completed prescription, download its PDF, or Save & Print.
9. When patient ID sharing is enabled, a completed save adds a copy to the matching local patient profile.

Unfinished edits are backed up to browser storage after a short debounce, restored after reload, and protected by the browser's unsaved-page warning. Saving removes the recovery copy. An explicit New blank action starts another document.

## 5. Library — `/dashboard/prescriptions`

Search, sort, filter saved/draft records, paginate, open for editing, download a PDF, share, duplicate to a new draft, or delete with a confirmation. Deleting a record also removes its local patient-profile copy.

## 6. Prescription editor — `/dashboard/templates`

Four starter layouts: Signature, Hospital, Minimal, and Practice. Customize:

- Template name, layout, accent color, and a custom color picker.
- Grotesk/serif/sans typography, body size, header size, and page margins.
- A4 or US Letter, header alignment, borders, and watermark.
- Doctor name, specialty, qualifications, registration, hospital identity, address, and contact details.
- Hospital logo upload with local resizing; typed signature and visibility.
- Clinical-section visibility and ordering, patient ID display, and footer message.

Save changes, save a separate copy, discard unsaved edits, or save and choose the default for new prescriptions. Every saved prescription stores a copy of its template and doctor header, so future template/profile changes do not rewrite the historical document.

## 7. Patients — `/dashboard/patients`

Create a patient with a unique four-digit ID, search the directory, inspect contact information and prescription history, and preview that patient's portal. Prescriptions written without an ID still remain in the doctor's library; they are not linked to a patient portal until explicitly shared.

## 8. Lifetime insights — `/dashboard/analytics`

Counts, activity trends, account-created date, first saved record, monthly total, upcoming follow-up dates, and CSV report download. Sample records are fictional historical examples; newly created local records contribute to the same demo view. Each demo identity retains its own creation timestamp.

## 9. Settings — `/dashboard/settings`

Edit the professional profile and logo, choose unfinished-edit backup and automatic patient sharing preferences, inspect the demo account, export a JSON backup, or reset the demo after confirmation.

## 10. Patient portal — `/patient`

Patients can log in with their four-digit ID (or their locally known email), see their ID, copy it, search shared prescriptions, view a document, download its PDF, and print. Only completed records with an explicit delivery to that patient ID appear. The doctor can preview `/patient?id=1042`; patient sessions always use their own session's ID.

## 11. PDF, printing, and sharing

- Client-generated PDF with the saved hospital header, layout, colors, logo, sections, signature, and page footers. Long text/medicine lists continue to extra pages.
- BDO Grotesk is embedded for the matching document font; standard PDF fonts are used for the optional serif/sans styles.
- Native printing uses a separate document-only view with A4/Letter page settings.
- Four-digit ID sharing updates the local patient-profile record.
- Email sharing records a clearly identified **simulation**. No email is sent. Real email/PDF delivery requires a later backend.

## 12. Frontend boundary and persistence

Application data lives under `doctors.workspace.v1` in `localStorage`; unfinished editor recovery entries use `doctors.unsaved.*`. Storage is shared only within this browser/origin, including same-origin tabs. There is no cross-device synchronization, secure access control, real multi-user authorization, or medical data service. Use fictional information in this demonstration. The existing landing-page newsletter endpoint is preserved and is separate from these frontend features.

## 13. Validation and handoff

Production build and strict TypeScript checks, original landing-page regression tests, authentication, patient linking, saving/recovery, PDF download, document-only printing, template snapshots, email simulation, patient login, directory/settings/report actions, and mobile/tablet/desktop overflow checks. Visual captures accompany the browser tests in `artifacts/`.

## Expanded outpatient workflow implementation

The next 13 implementation steps, route map, feature coverage, validation, and integration boundaries are recorded in [DOCTOR-WORKFLOW-AUDIT.md](DOCTOR-WORKFLOW-AUDIT.md). These extend the existing prescription workflow with scheduling, detailed charts, clinical libraries, investigations, documents, tasks, billing, portal conversations, clinics, team administration, activity history, and backup restoration while preserving the landing page and its design system.

## Future backend integration (not part of this frontend)

Replace demo sign-in with real authentication and doctor/patient permissions. Replace local state with server persistence, validate medical identifiers, securely generate and deliver PDFs, integrate consented email delivery, add cross-device patient linking, and enforce appropriate protection of medical records. None of these services is represented as active in the current demo.
