# Testing

How to fill this file: run each test, then write PASS or FAIL in the Result column, your name in Tester, and where you ran it in Mode (Mock, Local API or Live). If a test fails, fix the bug and test again.

Browsers: Chrome on desktop, Chrome on a phone (or the 375 px device view).

## Automated checks

| Check                                                     | Command (in the server folder) | Result              |
| --------------------------------------------------------- | ------------------------------ | ------------------- |
| Model rules                                               | `npm run rules`                | 21 passed, 0 failed |
| API smoke test (run `npm run seed` first, server running) | `npm run smoke`                | 44 passed, 0 failed |

## Manual test cases

| ID        | Feature           | Steps                                              | Expected                                                   | Mode      | Result | Tester |
| --------- | ----------------- | -------------------------------------------------- | ---------------------------------------------------------- | --------- | ------ | ------ |
| T01       | Register          | Use a new email and valid details                  | Account is created and the user is logged in               | Local API | PASS   | Hafsa  |
| T02       | Register          | Use an email that already exists                   | Message: Email already registered                          | Local API | PASS   | Hafsa  |
| T03       | Register          | Enter phone number 12345                           | Error shown next to the field                              | Local API | PASS   | Hafsa  |
| T04       | Login             | Correct email and password                         | Dashboard opens                                            | Local API | PASS   | Hafsa  |
| T05       | Login             | Wrong password                                     | Message: Invalid email or password                         | Local API | PASS   | Hafsa  |
| T06       | Login             | Deactivated user                                   | Message: Your account has been deactivated                 | Local API | PASS   | Hafsa  |
| T07       | Session           | Refresh the page after login                       | User stays logged in                                       | Local API | PASS   | Hafsa  |
| T08       | Logout            | Click Logout                                       | Token is removed, protected pages go to Login              | Local API | PASS   | Hafsa  |
| T09       | Roles             | Customer opens an admin page                       | Redirected away from the page                              | Local API | PASS   | Hafsa  |
| T10       | Search            | Search by name, category, city and sort            | The list changes correctly                                 | Local API | PASS   | Milhan |
| T11       | Provider register | Register with a valid CNIC image                   | Profile is pending verification                            | Local API | PASS   | Milhan |
| T12       | Provider register | Upload a PDF or a file over 2 MB                   | Error message is shown                                     | Local API | PASS   | Milhan |
| T13       | Admin verify      | Approve a pending provider                         | Provider appears in search                                 | Local API | PASS   | Milhan |
| T14       | Admin verify      | Reject without a reason, then with a reason        | Reason is required, provider sees it                       | Local API | PASS   | Milhan |
| T15       | Provider          | Resubmit a rejected profile                        | Status becomes pending again                               | Local API | PASS   | Milhan |
| T16       | Booking           | Use a past date, then a future date                | Error first, then a pending booking                        | Local API | PASS   | Kousar |
| T17       | Booking           | Provider accepts the booking                       | Customer can now see the provider phone                    | Local API | PASS   | Kousar |
| T18       | Booking           | Send an invalid status change through the API      | Error: Cannot change booking                               | Local API | PASS   | Kousar |
| T19       | Booking           | accepted, in progress, completed, confirmed        | Each step works and history is recorded                    | Local API | PASS   | Kousar |
| T20       | Booking           | Cancel a pending booking                           | Confirm dialog, then status cancelled                      | Local API | PASS   | Kousar |
| T21       | Review            | Review a confirmed booking with 5 stars            | Provider rating is updated                                 |
| Local API | PASS              | Dua                                                |
| T22       | Review            | Review the same booking again                      | Error: You have already reviewed this booking              |
| Local API | PASS              | Dua                                                |
| T23       | Complaint         | Resolve without a note, then with a note           | Note is required, then status resolved                     |
| Local API | PASS              | Dua                                                |
| T24       | Notifications     | Make a booking, then check the bell                | Count increases, Mark all read sets it to 0                |
| Local API | PASS              | Dua                                                |
| T25       | Admin stats       | Open the admin dashboard                           | Numbers match the data                                     |
| Local API | PASS              | Dua                                                |
| T26       | Admin users       | Deactivate a user                                  | That user cannot log in, own account cannot be deactivated | Local API | PASS   | Dua    |
| T27       | Responsive        | Open every page at 375 px width                    | Menu, forms and tables work                                | Local API | PASS   | Hafsa  |
| T28       | Password reset    | Forgot password, open the link, set a new password | Login works with the new password                          | Local API | PASS   | Hafsa  |
| T29       | Live site         | Full journey on the deployed site, on a phone      | Everything works                                           |           |        |        |
| T30       | Smoke test        | `npm run smoke`                                    | 0 failed                                                   | Local API | PASS   | Hafsa  |
