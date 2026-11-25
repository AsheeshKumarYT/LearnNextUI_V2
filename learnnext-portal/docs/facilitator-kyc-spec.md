# Facilitator KYC form: spec (from the reference build)

- **Source:** https://learnnext-portal-tp.netlify.app/kyc/fac-4. The facilitator opens this public page from their KYC invite link; it needs no sign-in.
- **How it was read:** on 2026-11-25, from the page and its `FacilitatorKyc` and `api` bundles. Nothing was typed or submitted.
- **This project today:** it has only the Training Partner side: Send KYC, Verify KYC (`VerifyFacilitator.jsx`) and `kycSections.jsx`. The facilitator-facing form does not exist yet.

## Page shell (`/kyc/:id`, outside the app shell)
- **Header:** the Logo on the left; on the right, a muted "Secure KYC form" with a green ShieldCheck icon. Width is max-w-6xl.
- **Loading state:** a page loader.
- **Screens other than the form:** each is a centred card (max-w-2xl) with an empty-state message.

  | When | Icon | Title | Description |
  |---|---|---|---|
  | Unknown id | Link | "This link isn’t valid" | "It may have expired. Ask your Training Partner to send the KYC link again." |
  | KYC already submitted, or just sent | CircleCheck | "Thanks — your KYC is sent for approval" (just sent) / "Your KYC is already sent for approval" | "Your Training Partner will review it. You’ll get an email once it’s approved, or if anything needs a change." |
  | Facilitator not in KYC status | ShieldCheck | "Your KYC is approved" | "There’s nothing more to fill in here." |

- **Invite data** (`kycInvite(id)`): `{ id, code, name, email, mobile, type ('facilitator' | partner firm), address, state: open|submitted|done, returned }`.
  - `state` is `open` when status is `kyc` and nothing has been submitted yet; `submitted` when status is `kyc` and `kycSubmittedAt` is set; `done` otherwise.

## Form layout
- **Heading:** "Hi {first name}, let’s complete your profile".
- **Subline:** a muted clock-style icon, then "Takes about 10 minutes. Keep your PAN card, a cancelled cheque and your certificates handy."
- **Returned for changes** (`invite.returned`): a warning box titled "Your Training Partner asked for a few changes", with a bullet per issue: `issue.note` or "Check your {section} details".
- **Desktop:** a 15rem sticky card on the left holding the vertical Stepper. Steps can be clicked only up to the furthest step reached.
- **Phones:** "Step X of N" with "Next: {label}", plus a thin primary progress bar.
- **Main card:** `tint="primary" subtleTint`, with a divided header showing the step icon, title and description.
- **Footer** (border-t):
  - Back: a ghost button with an ArrowLeft icon, shown from step 2.
  - Next: "Save & continue" with an arrow icon, or "Send for approval" with a ShieldCheck icon on the last step.
- **Validation:** errors show only after Next is pressed. Leaving a step resets that. Changing step scrolls to the top.
- **Form grid:** `grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5`.
- **Repeatable items:** each is a bordered rounded-xl panel with a title, an optional badge and a Remove icon button (danger on hover).
- **Add buttons:** an outline, dashed, full-width button with a Plus icon.

## Steps (the Partner firm step appears only when `type !== 'facilitator'`)

| # | key | Label | Icon | Description |
|---|---|---|---|---|
| 1 | personal | Personal details | user | Who you are and how to reach you |
| 2 | address | Address | map-pin | Current and permanent address |
| 3 | tax | Tax details | receipt | PAN, GST and CIN with their documents |
| 4 | bank | Bank details | landmark | Where your payments go — one primary account |
| 5 | qualifications | Qualifications | GraduationCap | Degrees, certifications and accreditations |
| 6 | experience | Experience | briefcase | Industries you’ve worked in |
| 7 | programs | BYLD certifications | Award | BYLD programs you’re certified or authorised for |
| (8) | firm | Partner firm | Building | Your firm’s details |
| 8/9 | social | Social media | share | Where people can find you |
| 9/10 | review | Review & send | ShieldCheck | Check everything and send for approval |

**File uploads (DocUpload):** single file by default; "PDF, JPG or PNG, up to 5 MB".

### 1 · Personal details
- **Facilitator code** (disabled): helper "Given to you by your Training Partner".
- **Name** (disabled).
- **Date of birth\*:** DatePicker with `pickMonthYear`, placeholder `DD-MM-YYYY`, latest date = 18 years ago. Error: "Pick your date of birth".
- **Country\*:** searchable select of the geo countries; default India.
- **Mobile number\*:** digits only, up to 10, prefilled from the invite. Must match `^[6-9]\d{9}$`. Error: "Enter a 10-digit mobile number".
- **Alternate mobile number** (optional): placeholder "Another number we can reach you on". Same rule as Mobile.
- **Email address** (disabled): from the invite.
- **Alternate email address** (optional): placeholder `you@example.com`.
  - "Enter a valid email" if the format is wrong.
  - "Use a different email from your main one" if it matches the main email.
- **Signature\*** (spans both columns): JPG or PNG, up to 2 MB. Hint: "A photo or scan of your signature — JPG or PNG, up to 2 MB". Error: "Upload an image of your signature".

### 2 · Address
- **Current address** (small uppercase muted label): an address block prefilled from the invite.
- **Checkbox** "My permanent address is the same as my current address", on by default. When unchecked, a **Permanent address** block appears.
- **Address block fields:**
  - Address line 1\*: placeholder "House / flat no., street", max 120. Error: "Enter the address".
  - Address line 2 (optional): placeholder "Area, landmark".
  - Country\*: searchable. Changing it resets State and City.
  - State\*: placeholder "Select state" or "Pick a country first".
  - City\*: placeholder "Select city" or "Pick a state first".
  - PIN code\*: numeric, max 6, placeholder "e.g. 110001", 5–6 digits.
  - Errors: "Choose the country / state / city", "Enter the PIN code".

### 3 · Tax details
- **PAN number\*:** placeholder "e.g. ABCDE1234F"; uppercase letters and digits only. Must match `^[A-Z]{5}[0-9]{4}[A-Z]$`. Error: "PAN is 10 characters, like ABCDE1234F".
- **PAN card\*:** file. Error: "Upload your PAN card".
- **GST number** (optional): helper "Only if you’re registered for GST", placeholder "e.g. 07ABCDE1234F1Z5". Must match `^\d{2}[A-Z]{5}\d{4}[A-Z][0-9A-Z]Z[0-9A-Z]$`. Error: "GSTIN is 15 characters, like 07ABCDE1234F1Z5".
- **GST certificate:** disabled until a GST number is entered, then required. Error: "Upload your GST certificate".
- **CIN number:** optional for facilitators, required for firms.
  - Helper: "Only for registered companies" (facilitator) or "Your firm’s Corporate Identification Number" (firm).
  - Placeholder: "e.g. U80100DL2015PTC123456". Must match `^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$`.
  - Errors: "CIN is 21 characters, like U80100DL2015PTC123456"; "Enter your firm’s CIN" when a firm leaves it empty.
- **Certificate of incorporation:** disabled until a CIN is entered, then required. Error: "Upload the certificate of incorporation".

### 4 · Bank details (1–4 accounts)
- **Panel title:** "Bank account", or "Account N" when there are several.
- **Badge:**
  - The primary account shows a soft "★ Primary" pill.
  - Other accounts show a link button, "Make primary".
  - Removing the primary account makes the first remaining account primary.
- **Fields:**
  - Bank name\*: searchable select of the bank master names. Error: "Choose the bank".
  - Account holder name\*: prefilled with the facilitator's name. Error: "Enter the name on the account".
  - Bank account no.\*: digits only, 9–18. Error: "Account numbers have 9 to 18 digits".
  - Confirm account no.\*: paste is blocked. Error: "The account numbers don’t match".
  - IFSC code\*: placeholder "e.g. HDFC0000572". Must match `^[A-Z]{4}0[A-Z0-9]{6}$`. Error: "IFSC is 11 characters, like HDFC0000572".
  - Branch code (optional): uppercase, max 20.
  - Branch name (optional, spans both columns): placeholder "e.g. Sector 44, Gurugram".
  - Proof of account\* (spans both columns): a small segmented control (Cancelled cheque photo / Passbook photo) above a file upload. Error: "Upload the cancelled cheque photo" or "Upload the passbook photo".
- **Add button:** "Add another bank account", hidden once there are 4 accounts.

### 5 · Qualifications (at least 1)
- **Panel title:** "Qualification N". Remove is available when there is more than one.
- **Fields:**
  - Education type\*: Graduation / Post Graduation / Certification / Doctorate / Accreditation. Error: "Choose the education type".
  - Accreditation level\*: shown only for Accreditation (ACC / PCC / MCC / Level 1 / Level 2); otherwise an empty cell. Error: "Choose the level".
  - Course name\*: placeholder "e.g. MBA, ICF Coaching". Error: "Enter the course name".
  - College / institute\*. Error: "Enter the college or institute".
  - Course start year\* and Course end year\*: year selects from the current year back to 1960.
    - Start year error: "Choose the start year".
    - End year errors: "Choose the end year"; "Can’t be before the start year".
  - Supporting document (optional): file.
- **Add button:** "Add another qualification".

### 6 · Experience (at least 1)
- **Panel title:** "Industry N".
- **Fields:**
  - Industry type\*: searchable select of the industry master. Errors: "Choose the industry"; "You’ve added this industry already" for a duplicate.
  - Experience type\*: Fresher / Experienced. Error: "Choose the experience type".
  - How long\* (Experienced only): Years select (0–40) and Months select (0–11), in a grid of 2 columns, `sm:max-w-sm`. Error: "Enter how long" when both are 0.
- **Add button:** "Add another industry".

### 7 · BYLD certifications (optional, can be 0)
- **Empty state:** a dashed box, "Certified or authorised to run a BYLD program? Add it here. You can skip this if not."
- **Panel title:** "Certification N". Remove is always available.
- **Fields:**
  - Entity\*: active entities, searchable. Changing it resets the sub-entity and program.
  - Sub-entity\*: filtered by entity. Placeholder "Pick an entity first" until an entity is chosen.
  - Program\* (spans both columns): filtered by entity. Placeholder "No programs for this entity yet" (disabled) when there are none.
  - Certificate (optional): file.
- **Add button:** "Add a BYLD certification".

### (8) · Partner firm (firms only)
- **Firm name\*.** Error: "Enter the firm name".
- **Email (head office)\*.** Error: "Enter the head-office email".
- **Mobile no.\*:** 10 digits, same rule as Mobile.
- **Website** (optional): placeholder `www.yourfirm.com`. Error: "Enter a valid website".
- **Logo\*:** JPG, PNG or SVG, up to 2 MB. Error: "Upload the firm’s logo".
- **Firm address:** the same address block as step 2.

### Social media (max-w-xl, single column)
- LinkedIn (`https://www.linkedin.com/in/…`), Facebook (`https://www.facebook.com/…`) and X / Twitter (`https://x.com/…`). All optional, max 200.
- Each must match `^https?://\S+\.\S+`. Error: "Paste the full link, starting with https://".

### Review & send
- **Summary:** a 2-column grid of summary cards. Each card has the step icon, the label, an "Edit" link that jumps to that step, and a `dl` of rows (label column w-24).
  - Personal: Name, Mobile (+91 …), Email, Signature file name.
  - Address: Current, and Permanent ("Same as current" when ticked).
  - Tax: PAN, GST ("Not registered" when empty), CIN ("—" when empty).
  - Bank: Primary (`bank · account · IFSC`), Accounts (count).
  - Qualifications: `{type}` → `course, college (start–end)`.
  - Experience: `industry` → "Fresher" or "X yrs Y mos".
  - BYLD: `entity` → `program`, or "BYLD programs: None added".
  - Firm: Firm, Contact (`email · +91 mobile`).
  - Social: LinkedIn, Facebook, X / Twitter, with "—" when empty.
- **Comment\*:** textarea, 3 rows, max 500, with a counter. Helper: "A note for your Training Partner — e.g. anything they should know while reviewing". Error: "Add a short comment for your Training Partner".
- **Confirmation box:** a bordered box (danger border on error) with the checkbox "I, {name}, confirm these details are correct and the documents are mine." Error: "Please confirm the details are correct".
- **Send for approval** calls `submitKyc(id, payload)`.
  - On error, a toast: "Couldn’t send your KYC" with the error message.
  - On success, the "Thanks — your KYC is sent for approval" screen.

## What submit stores on the facilitator
- **Saved fields:** `kycForm` (the full payload), `kycSubmittedAt` set to now, `kycReturned` cleared.
- **Copied onto the facilitator record:**
  - `mobile`.
  - `industries`: unique, from experience.
  - `experience`: the maximum years.
  - `certifications`: the course names of Certification and Accreditation qualifications.
  - `entities`: from the BYLD certifications.
  - The address, taken from the current address.
- **Payload shape:**
  - personal `{dob, country, mobile, altMobile, email, altEmail, signatureDoc}`.
  - address `{current, permanent}`.
  - tax `{pan, panDoc, gst, gstDoc, cin, cinDoc}`.
  - banks `{primary, secondary[]}`, each `{bank, account, ifsc, holder, branchCode, branchName, cheque|passbook}`.
  - qualifications `[{type, course, start, end, college, doc}]`.
  - experience `[{industry, type, years (decimal)}]`.
  - certifications `[{entityId, entity, subEntity, program, certificate}]`.
  - firm (or null), social, comment.
- **Errors thrown:**
  - "This KYC link is no longer valid."
  - "Your KYC has already been approved."
  - "Your KYC is already submitted and waiting for review."
- **Lookups** (`kycLookups`): industries (Industry master), banks (Bank master), geo, active entities, sub-entities and programs (with their `entity`).
