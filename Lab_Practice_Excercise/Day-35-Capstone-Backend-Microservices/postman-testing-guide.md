# Postman Testing Guide (Day 35)

Collection: `../Capstone-Project/documentation/postman/Student-Management.postman_collection.json`

1. Start the full stack (see `../Capstone-Project/README.md` run order).
2. Import the collection into Postman. Collection variables:
   `baseUrl = http://localhost:8080` (gateway), `token = ` (empty).
3. Run **Auth > Login (admin)**. Copy `token` from the response into the
   collection variable `token` (all other requests use Bearer auth).
4. **Students:** list -> register student -> get by id -> search ->
   update -> student course -> delete (delete last; re-register if needed).
5. **Courses:** create course (note the returned id) -> list -> by
   department -> update -> delete.
6. **Marks:** create marks -> list -> by student -> notifications
   (should contain the registration event from step 4) -> update -> delete.
7. Negative checks: **Auth > Unauthorized check** (expect 401);
   register the same student email twice (expect 409); send marks=150
   for a student (expect 400 with details); get student id 9999 (404).

Record your own results/screenshots in `screenshots/` - expected
status codes above are the test oracle, not recorded outcomes.
