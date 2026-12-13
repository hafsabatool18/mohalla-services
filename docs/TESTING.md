# Testing

How to fill this file: run each test, then write PASS or FAIL in the Result column, your name in Tester, and where you ran it in Mode (Mock, Local API or Live). If a test fails, fix the bug and test again.

Browsers: Chrome on desktop, Chrome on a phone (or the 375 px device view).

## Automated checks

| Check | Command (in the server folder) | Result |
| --- | --- | --- |
| Model rules | `npm run rules` | |
| API smoke test (run `npm run seed` first, server running) | `npm run smoke` | |

## Manual test cases

| ID | Feature | Steps | Expected | Mode | Result | Tester |
| --- | --- | --- | --- | --- | --- | --- |
| T01 | Register | Naya email, valid data | Account bane, login ho | | | |
| T02 | Register | Wohi email dobara | Email already registered | | | |
| T03 | Register | Phone 12345 | Field ke saath error | | | |
| T04 | Login | Sahi email aur password | Dashboard khule | | | |
| T05 | Login | Ghalat password | Invalid email or password | | | |
| T06 | Login | Deactivated user | Your account has been deactivated | | | |
| T07 | Session | Page refresh | Login bana rahe | | | |
| T08 | Logout | Logout dabao | Token hat jaye, protected page par login | | | |
| T09 | Role | Customer se /admin | Home par bhej do, API 403 | | | |
| T10 | Search | Naam, category, city, sort | List sahi badle | | | |
| T11 | Provider register | Valid CNIC image | Pending, admin ko notification | | | |
| T12 | Provider register | PDF ya 2 MB se badi file | Error message | | | |
| T13 | Admin verify | Approve | Provider search mein aaye | | | |
| T14 | Admin verify | Reject bina reason, phir reason ke saath | Reason zaroori, provider ko dikhe | | | |
| T15 | Provider | Rejected profile resubmit | Dobara pending | | | |
| T16 | Booking | Purani tareekh, phir kal ki | 400, phir pending booking | Local API | PASS | Member 3 |
| T17 | Booking | Provider accept | Customer ko phone dikhe | Local API | PASS | Member 3 |
| T18 | Booking | Customer API se accepted bheje | 400 Cannot change booking | Local API | PASS | Member 3 |
| T19 | Booking | accepted, in_progress, completed, confirmed | Har step theek, history bane | Local API | PASS | Member 3 |
| T20 | Booking | Pending mein cancel | Confirm dialog, cancelled | Local API | PASS | Member 3 |
| T21 | Review | Confirmed booking par 5 star | Provider ki rating badle | | | |
| T22 | Review | Usi booking par dobara | You have already reviewed this booking | | | |
| T23 | Complaint | Resolve bina note, phir note ke saath | Note zaroori, phir resolved | | | |
| T24 | Notification | Booking ke baad | Bell ka count badle, mark all read se 0 | | | |
| T25 | Admin stats | Dashboard ke numbers | Data se match | | | |
| T26 | Admin users | User deactivate | Wo login na kar sake, apna account deactivate nahi hota | | | |
| T27 | Responsive | 375 px par har page | Menu, forms, tables theek | | | |
| T28 | Password reset | Forgot, link, naya password | Naye password se login | | | |
| T29 | Live site | Poori journey phone par | Sab chale | | | |
| T30 | Smoke test | npm run smoke | 0 failed | | | |