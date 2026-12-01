# AI Log
<!--
This file is your record of how you worked with AI (Gemini, ChatGPT, or Claude).
Using AI is allowed. Hiding it is not. This log shows your instructor that YOU
reviewed, understood, and made decisions about your code.

WHEN to add an entry:
- Every time you use AI to plan, write, explain, or debug a part of your app.
- Add the entry right after that step works, BEFORE you commit. Don't write it all at the end.

HOW to write an entry:
- Copy the template below and fill it in. Newest entry at the bottom.
- Write in your own words. Short is fine, but be specific.
- "What I changed or rejected" is the most important part. Even small changes count:
  renaming a class, fixing a bug the AI made, simplifying code, or saying no to a suggestion.
- If you used the AI's code exactly as given, write why it was okay and what you checked.

TEMPLATE (copy from here):

## Entry [#]: [Date]
- **User story:** [US# and short title]
- **What I asked:** [Your prompt, or a short summary of it]
- **What the AI suggested:** [1–2 sentences summarizing the AI's answer]
- **What I changed or rejected, and why:** [Your decisions in your own words]
- **How I tested it:** [Which acceptance criteria you checked, and whether each passed]
- **What I learned:** [One new thing you now understand]

EXAMPLE:

## Entry 3: Nov 20, 2026
- **User story:** US1: View today's menu

- **What I asked:** "Show me how to display my menu array as cards on app.html."

- **What the AI suggested:** A forEach loop that builds the cards with innerHTML.

- **What I changed or rejected, and why:** Renamed `.item-card` to `.menu-card` to match
  my CSS. The AI forgot the empty menu case, so I asked for a hint and added a
  "No dishes today yet" message myself.
  
- **How I tested it:** AC1.1 passed (cards show name, photo, price). AC1.3 passed
 after my fix (empty message shows).
  
- **What I learned:** forEach runs the same code once for every item in an array.

Minimum of 5 meaningful AI logs.
-->

## Entry 1: [Date]
- **User story:**
- **What I asked:**
- **What the AI suggested:**
- **What I changed or rejected, and why:**
- **How I tested it:**
- **What I learned:**

## Entry 1: 11/28/26
**User story 1:** View student profile, fee tables, and payment receipts

-**What I asked:** "Shorten the CSS, center the sidebar links and table cells, put the login time below the date, make the student profile show up automatically with JavaScript, and add a receipt pop-up with a Print button that does not print and a Close button on the bottom right."

-**What the AI suggested:** Shorter CSS rules with centered table columns, separate lines for the login date and time, JavaScript to fill in the student profile and receipt details, and a button container to line up the Print and Close buttons.

-**What I changed or rejected, and why:** Moved the time below the date so it fits cleanly, centered the fees and PAID/UNPAID badges again after shortening the CSS, and matched the Print and Close button heights on the bottom right.

-**How I tested it:** Opened app.html in the browser, toggled the menu and account dropdown, checked the profile and table text, opened a receipt pop-up, clicked Print to confirm it did not print, and clicked Close.

-**What I learned:** Flexbox makes it easy to line up items in the sidebar and pop-up box without writing lots of CSS.




## Entry 2: 11/29/26
-**US1**: As a School Admin, I want to post school-wide fees for all departments so that campus-wide obligations apply to every student.

- **What I asked:** Asked to connect the school admin fee form to the student pages (`app.html` and `overview.html`), and add links in `index.html` to open both pages.
  
- **What the AI suggested:** Used `localStorage` (`spots_school_wide_fees`) to save new fees from the admin form, added those saved fees to the student's base fee count (`2`), updated the fee count and welcome message on load, and added `<a>` links in `index.html`.
  
- **What I changed or rejected, and why:** None yet—used the code as given to test it.
  
- **How I tested it:** Opened `index.html`, went to `admin/school-admin.html`, added a fee using the form, and opened or refreshed `app.html` and `overview.html` to see if the fee count and message went up.
  
- **What I learned:** Different HTML pages can share data in the browser using `localStorage`, and checking if an element exists first (`if (...)`) prevents errors when one JS file is used on multiple pages.


  

## Entry 3: 11/29/26
-**User story 3:** As a School Admin, I want to filter collection metrics, student counts, and posted fees by department or institute so that I can check records for a specific unit.

-**What I asked:** Asked how to filter the admin overview and posted fees by department (ALL, ICS, IBM, ITE) so selecting a unit like ICS only shows ICS fees, student counts, and expected amounts, plus a way to reset back to all units.

-**What the AI suggested:** Added department scope filtering (feeMatchesFilter, normalizeScope, and getFilteredStudentCount) in script.js, connected the <select> filter and Reset button listeners to re-render the breakdown cards and manageable fee list, and added empty-state banners when a selected unit has no posted fees.

-**What I changed or rejected, and why:** Kept the native <select> dropdown and localStorage fee structure so existing posted fees work seamlessly without changing the overall layout.

-**How I tested it:** Posted fees with different scopes (ALL, ICS, IBM, ITE), switched the department filter dropdown to ICS, verified that only ICS-matching fees and student counts appeared, and clicked Reset to confirm all units returned.

-**What I learned:** Normalizing department values (ALL, ICS, IBM, ITE) and filtering the localStorage array before rendering lets one render function dynamically update student counts, expected totals, and empty states for any selected unit.




## Entry 4: 11/30/26
-**US3:** As a Department Treasurer, I want to view the student clearance list with real-time clearance statuses so that I can verify which students are automatically cleared once all required fees are paid.
Connected with US1: As a Department Treasurer, I want to search, filter, and use a dropdown to update a student's fee status to Paid or Unpaid so that payment records stay accurate without manual errors.

-**What I asked:** Asked whether paymentRecords could be removed since fees are already stored, and how the fee payment tracking and clearance tables work together in the code.

-**What the AI suggested:** Explained that departmentFees only stores fee definitions while paymentRecords tracks per-student Paid/Unpaid statuses and timestamps (datePaid, timePaid), so removing paymentRecords would prevent persistence and clearance checks.
Showed how renderPaymentTable() (US1) updates a payment record and calls refreshTreasurerUI(), which saves state and triggers renderClearanceTable() (US3) to recount paid fees out of applicable fees (paidCount / applicable.length) and automatically set a student's status to "Cleared" or "Not Cleared" using normalized non-dashed IDs.

-**What I changed or rejected, and why:** Kept paymentRecords and non-dashed student IDs (stripDashes) rather than removing payment records or mixing dashed IDs, so changing a fee dropdown in US1 immediately and accurately reflects in US3's real-time clearance status without duplicate rows.

-**How I tested it:** Changed a student's payment status dropdown between Paid and Unpaid in the payment table and checked that the clearance table updated the paid fee count (paidCount / applicable.length) and clearance badge (Cleared / Not Cleared) right away, including after clearing old dashed localStorage entries.

-**What I learned:** I learned that updating a student's payment status in US1 automatically recalculates their clearance in US3 using their saved payment records, so I don't have to update clearance manually.




## Entry 5: 11/29/2026 - US1, US2, US3: Department Treasurer Dashboard Layout & Navigation
**User story:** US1, US2, US3 — Department Treasurer Dashboard Skeleton, Sidebar Navigation, and Account Menu

**What I asked:** "Give me the HTML, script, and CSS skeleton for the SPOTS Department Treasurer Dashboard, including the upper-left hamburger sidebar toggle, dynamic Last Login timestamp, and the upper-right My Account dropdown with Log Out."

**What the AI suggested:** A single-page dashboard layout of the html, css, and JavaScript using a clickable left sidebar (SPOT SYSTEM) 

**What I changed or rejected, and why:**
Rejected the single page code combining all the html, css, and JavaScript in one file. Since it'll be hard for us to navigate which is which as a beginner and we rejected the code that's very on a next level part.

**How I tested it:** Opened the html file specified for the dashboard for treasurer in the browser, clicked the upper-left hamburger icon to verify the sidebar collapsed and expanded smoothly, clicked My Account to check the user info and Log Out redirect, and refreshed the page to confirm.

**What I learned:** A fully blown Ai code is hard to understand, especially when making a web system
