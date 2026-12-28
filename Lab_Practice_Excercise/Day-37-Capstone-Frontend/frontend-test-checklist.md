# Frontend Manual Test Checklist (Day 37)

Tick these off against your own run; note actual results.
- [ ] Login with wrong password shows an error, stays on login page.
- [ ] Login as admin: dashboard counts load; Register/Courses/Marks forms visible.
- [ ] Register a student with marks > 100: client validation blocks submit.
- [ ] Register a valid student: success message, appears on dashboard.
- [ ] Search filters the student table; empty search shows all.
- [ ] Course create/edit/delete works as admin.
- [ ] Marks add shows auto-calculated grade; filter by student works.
- [ ] Login as student: no create forms, no delete buttons; data still readable.
- [ ] Refresh the page while logged in: session persists.
- [ ] Logout, then open `/` directly: redirected to login.
- [ ] Stop the gateway and reload: network error message is shown, not a blank page.
