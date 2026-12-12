# Booking Flow Test Results (Module 4, Member 3, PR 1)

Date: 12 December 2026
Environment: Local (React frontend, Express backend, MongoDB Atlas database mohalla_m3)

## UI tests

| No. | Test | Result |
|---|---|---|
| 1 | Booking with a past date is blocked | PASS |
| 2 | Booking with a future date is created | PASS |
| 3 | Provider can accept, start and complete the booking | PASS |
| 4 | Customer can see the provider phone after acceptance | PASS |
| 5 | Customer can confirm completion and submit a review | PASS |
| 6 | Customer can cancel a pending booking | PASS |
| 7 | Provider can reject a booking with a reason, and the customer sees it | PASS |
| 8 | Another customer cannot open the booking | PASS |
| 9 | Admin booking filters work | PASS |
| 10 | Customer dashboard count and notification "mark all read" work | PASS |

## API tests (Thunder Client)

| No. | Request | Result |
|---|---|---|
| 1 | Customer changes pending to accepted: 400 | PASS |
| 2 | Customer changes accepted to cancelled: 400 | PASS |
| 3 | Provider changes completed to confirmed: 400 | PASS |

## Notes

- The first "Start" attempt showed an error. It worked after logging in as the provider in a separate window.
- No code changes were needed for the booking flow.