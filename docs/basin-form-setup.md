# Aqua Lounge party enquiry form: Basin setup requirements

Status: **not built, on hold by owner decision (2026-12-02).** No Basin plan is purchased and no live form is
created without the owner's explicit approval. The page keeps showing the confirmed direct contacts until the owner decisions and the form
endpoint below are available (brief §8, §16.18).

Source: Basin's official documentation, read on 2026-12-02. Every Basin statement below is from one of these pages.
Anything the documentation does not state is marked **not documented** and must be checked by a test submission,
never assumed.

| Ref | Page |
|---|---|
| FB | https://docs.usebasin.com/creating-forms/form-backend/ |
| NE | https://docs.usebasin.com/email-notifications/notifications/ |
| SF | https://docs.usebasin.com/spam-protection/advanced-filters/ |
| SO | https://docs.usebasin.com/spam-protection/overview/ |
| RD | https://docs.usebasin.com/advanced-features/redirects/ |
| DS | https://docs.usebasin.com/advanced-features/data-storage/ |
| VA | https://docs.usebasin.com/advanced-features/validation/ |
| PC | https://docs.usebasin.com/plan-comparison/ |
| FAQ | https://docs.usebasin.com/faq/ |
| PR | https://usebasin.com/pricing (read by Claude's fetch tool, not re-checked) |

Already decided (brief §8; not re-asked): Basin backend; both info@hotelrunwayinn.com and bookings.runwayinn@gmail.com
are notified; the form says it is an enquiry, not a confirmed reservation; consent checkbox; privacy disclosure
linking to the Privacy Policy; spam protection; accessible inline validation, error and success states; only the
fields the enquiry needs; no response time until approved; form values never reach analytics or recordings.

## 1. What Basin documents

### Endpoint and form
- Each form gets a unique endpoint of the form `https://usebasin.com/f/1a2b3c4d5e6f`. It is created with **Create a
  Form** on the dashboard, and copied from the form's **Setup** page (FB).
- A plain HTML form posts to it: `<form action="https://usebasin.com/f/…" method="POST">`. Every input needs a
  `name` (FB). Basin's own examples add `accept-charset="UTF-8"` (SF).
- JavaScript submissions are "supported by default"; content type may be JSON, form-data or
  x-www-form-urlencoded; for JSON "you must set the Accept header to `application/json`" (FB).
- **Not documented:** the JSON response body, the status codes for success and failure, and CORS behaviour.
- If the site sets a Content Security Policy: `form-action 'self' usebasin.com` and `connect-src 'self' usebasin.com`
  (FAQ). This site currently sets no CSP.

### After submission
- Without a custom redirect, visitors see Basin's default success page (FB).
- A custom redirect (a full URL or a path starting with `/`) is set in the form's settings. It is a paid feature:
  "not available to Free users" (RD). PC lists Custom Redirect URLs for Starter and above.

### Spam protection
- Basin's own spam checking is "always enabled" (SF). Its versions differ in what leaves Basin (SF):
  - Version 1 (legacy) sends the content, email address, IP address and user agent to CleanTalk.
  - Versions 2.2 and 2.3 use Basin's own models.
  - Versions 3 and 3.1 also send the submission's content to OpenAI.
- Honeypot: Basin's basic example is `<input type="hidden" name="_gotcha">` (SF). Custom honeypot names are Growth
  and above (SF, PC). **Not documented:** whether `_gotcha` is honoured on the Free plan; the test submissions
  in §4 check it.
- Allowed domains (all plans, PC): Form → Settings → Spam → Allowed Domains, Enter after each. Basin checks the
  request's `Origin` header, subdomains included (SF).
- CAPTCHA (all plans, PC): reCAPTCHA v2/v3 (Basin supplies site keys), hCaptcha, or Cloudflare Turnstile (own keys
  from Cloudflare) (SO, SF). Each loads a third-party script in the visitor's browser.
- Spam submissions do not count toward the monthly limit (FAQ), and Basin does not email them by default (NE).

### Notifications
- Forms → Form → Emails. Fields: "Send emails to:", "CC Email (Copy Recipients):", "BCC Email (Hidden Copy
  Recipients):" (NE). Notification emails are on all plans (NE).
- **Each address must be verified** by clicking a link Basin sends. The link expires after 48 hours; it can be
  resent once per hour per address. Unverified addresses receive nothing (NE).
- **Not documented:** whether the notification's Reply-To is set from the submitted email field. Test in §4.

### Validation
- HTML attributes such as `required` and `type` are checked in the browser. **Not documented:** that Basin rejects
  a submission with a missing required field on its server.
- Basin's phone and email validation checks numbers and addresses against live data. It uses credits: the Free plan
  has none included; Starter includes 100 a month (VA). Not needed for this form.

### Data and privacy
- Basin is operated by Moonshot Ventures Inc. in British Columbia, Canada; some sub-processors are US-based (FAQ).
  There is no Canada-only residency option (FAQ).
- Basin always stores submissions; there is no email-only mode (FAQ). Retention is set per form (Form → Settings →
  General, DS); plan maximums: Free 30 days, Starter 365 days, Growth 4 years, Pro 10 years (PC). PR showed different
  figures for Growth and above; check the live page.
- Data export: Starter and above (PC). Deletion: individually, in bulk or via the API (FAQ).
- Basin publishes a Data Processing Agreement at usebasin.com/dpa, part of its Terms for GDPR customers (FAQ).
- Basin's terms say it is not designed for special-category (e.g. health) data (FAQ). The form must not ask for it.
- Basin's FAQ states that its tools do not make a form compliant: the hotel remains responsible for its notices,
  consent, retention and data requests. India's DPDP Act obligations are for the lawyer's review (brief §16.14).

### Plans (PC; prices from PR, to be checked on the live page)
| | Free | Starter | Growth |
|---|---|---|---|
| Submissions a month (spam excluded) | 50 | 250 | 1,000 |
| Forms | 1 | 3 | unlimited |
| Custom redirect to our thank-you page | no | yes | yes |
| Data export | no | yes | yes |
| Retention maximum | 30 days | 365 days | 4 years |
| Custom honeypot name | no | no | yes |
| Notifications, allowed domains, CAPTCHA, JavaScript submissions | yes | yes | yes |

On Free, after 50 submissions "submissions may be restricted until the next month" (FAQ); PC mentions only email
warnings. The two pages differ.

## 2. What the owner must do in Basin

1. **Choose a plan** (owner decision). Recommendation: **Starter**. It is the lowest plan with a redirect back to
   our own "thank you" page for visitors without JavaScript, and with data export. Free works with JavaScript, but
   without it visitors would land on Basin's generic page, which cannot say "enquiry, not a booking".
2. **Create the form**: name it "Aqua Lounge party enquiry" (any name works; FB says the name is required).
3. **Notifications** (Forms → Form → Emails): "Send emails to: info@hotelrunwayinn.com"; "CC Email:
   bookings.runwayinn@gmail.com". **Open both inboxes and click Basin's verification link within 48 hours.**
4. **Spam** (Form → Settings → Spam):
   - Allowed Domains: `omc26.github.io` now; add the production domain at migration (§16.3).
   - Spam-checking version: **2.3**, unless you accept that version 3 sends enquiry text to OpenAI.
   - Leave CAPTCHA off (recommendation; see §3).
5. **Retention** (Form → Settings → General): choose how long enquiries are kept. Example: 365 days on Starter.
   This must match the Privacy Policy.
6. **Redirect** (Starter and above): leave it empty for now; Claude supplies the exact thank-you URL when building.
7. **Send Claude the endpoint URL** from the form's Setup page. It is not secret (it is visible in the page source),
   so it can go in the conversation.

## 3. Form fields (owner-confirmed, content package 2026-12-03)

The owner's field list (brief §15, 2026-12-03) replaces the earlier recommendation. Field labels are the owner's;
helper text and error wording are draft copy for approval. The form stays **on hold**: nothing is built until the
owner approves the Basin plan and form (B1–B5).

| Field (owner’s label) | Name | Required (proposed) | Notes |
|---|---|---|---|
| Name | `name` | yes | |
| Phone number | `phone` | yes | |
| Email address | `email` | yes | Needed for the same-day reply; the owner listed it among the fields |
| Event date | `date` | yes | Native date input |
| Event type | `event_type` | yes | Free text: no list of occasions is recorded, so none is invented |
| Number of guests | `guests` | yes | No maximum: Aqua Lounge capacity is not a recorded fact |
| Special requests | `message` | no | |
| Consent checkbox | `consent` | yes | Brief §8; links to the Privacy Policy; wording from the lawyer |
| Honeypot (hidden) | `_gotcha` | n/a | Spam, no third party |

Confirmed with the form: notifications to info@hotelrunwayinn.com and bookings.runwayinn@gmail.com; "The hotel will
respond to Aqua Lounge enquiries on the same day." (fact `aqua.enquiryResponseTime`); the submission is an enquiry,
never a confirmed booking. Airport-transfer enquiries stay separate (Location page, by phone). Which team handles
the enquiries is not named (not needed for the build).

Spam: Basin's always-on checking, the honeypot and Allowed Domains need no third-party script and nothing extra in
the Privacy or Cookie policies. Add Turnstile or hCaptcha only if spam gets through after launch.

## 4. How it will be built and tested (once B1–B5 exist)

- A native HTML form posting to the endpoint, which works without JavaScript (Starter redirect back to a site
  "thank you" page that repeats "enquiry, not a booking").
- With JavaScript: inline validation, an in-page success message, and an error message that offers the direct
  contacts if sending fails. The success and error handling waits for real responses from the endpoint, because
  Basin does not document its JSON responses.
- No analytics or recordings on form values (brief §11); no new dependency (BasinJS is not needed).
- Tests in this project: the automated suite uses a local stand-in endpoint, so no real submissions are sent.
- Live tests with the real endpoint (owner present): a few submissions marked "TEST" check that both inboxes receive
  them, the Reply-To, the `_gotcha` honeypot (a filled-in honeypot must be marked spam), the redirect, and what the
  JSON response looks like. Basin documents no test mode, so these count toward the monthly limit. Delete them from
  the dashboard afterwards.
