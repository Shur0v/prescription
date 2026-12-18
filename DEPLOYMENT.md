# Prescribe.site preview

## Local startup

1. Create a dedicated PostgreSQL database and restricted role for Prescribe.site. Copy `.env.example` to `.env.local` and set the database URL, preview origin and a fresh 32-byte hexadecimal encryption key. Preserve that key alongside the backup recovery material.
2. Run `npm ci`, `npm run db:bootstrap`, then `npm run dev`. The bootstrap command prints the temporary administrator password only on first creation. Sign in at `http://127.0.0.1:3100` and replace that password.
3. To exercise **BloodNet connection**, run an isolated BloodNet instance on a loopback port using a disposable database. Configure its clinical API token and ES256 public key. Create a dedicated clinician with a `synthetic:` subject and an approved practice assignment, then create a test patient with a reserved `.invalid` email address. For a production-mode synthetic BloodNet instance, set `PRESCRIBE_ALLOW_SYNTHETIC=1` and use a loopback public base URL. Configure the matching private key, token, subject, patient code and loopback origin in the Prescribe.site environment. The test connector always uses the configured synthetic patient code.
4. Write and save sample drafts and templates, reload the workspace, and verify access to the data after sign-in. In BloodNet connection, open a test visit, filter records, send a test prescription, then confirm the inbox entry and queued email on the isolated BloodNet instance. Reuse the current form’s delivery request after a timeout. BloodNet delivery retries use the prescription’s external ID.

## Existing BloodNet VPS

1. Confirm the Prescribe.site Git remote and push the reviewed commit to its `main`. Deploy any required BloodNet change through its existing release script first.
2. Use a dedicated `prescribe` operating-system account and a dedicated PostgreSQL database and role. Use `/var/www/prescribe` for the app. Prepare the DNS record and TLS certificate for `prescribe.site`.
3. Set `PRESCRIBE_PREVIEW_ORIGIN=https://prescribe.site` and production preview database credentials in `/etc/prescribe/preview.env`. Keep the file readable only by the deployment operator and service account. Use keys and credentials distinct from the BloodNet live site. Any enabled BloodNet test bridge must target a separate synthetic BloodNet instance on the loopback interface. Leave its environment variables unset when that instance is unavailable.
4. From the reviewed Prescribe.site checkout, run `npm ci` and `npm run build`. Apply the additive bootstrap SQL and create the preview administrator with `npm run db:bootstrap`, passing the same environment as the service. Retain the new password outside source control.
5. Install and validate the systemd and Nginx examples under `deploy/` for the actual server paths. Run `nginx -t` before reloading Nginx and use `systemctl enable --now prescribe` after installing the unit. Keep the service bound to loopback.
6. Verify HTTPS and check `/api/preview/health` on Prescribe.site and `/api/health` on BloodNet. Exercise sign-in, password rotation, preview data access, and the synthetic delivery path. Check BloodNet’s email worker and its test SMTP sink independently. Snapshot the Prescribe.site database before releases and preserve the encryption key with recovery material. Roll back the Prescribe.site checkout and restart its service when needed.

The preview account is for synthetic evaluation. Verified clinician and patient sign-in, live access and OTP enrollment are the next authentication phase. Existing ES256 and AES-256-GCM controls have distinct roles. A post-quantum rollout needs separate protocol and key-management verification.

## Verification

The local smoke test covers rejected anonymous and cross-origin requests, first-use password rotation, encrypted saves, stale-write protection, an approved synthetic visit, filtered records, download, duplicate delivery protection, the BloodNet email queue and shared image compression. The email worker was checked with a test transport. Repeat the test with the VPS staging database and configured SMTP sink after deployment.

The dependency audit flags DOMPurify through jsPDF. The current PDF writer uses jsPDF's text and image methods. Recheck the dependency audit before public rollout and keep HTML-to-PDF outside the preview.
