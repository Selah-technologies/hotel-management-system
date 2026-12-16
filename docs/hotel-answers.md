# Hotel answers

Questions for the hotel. The web app shows "TO BE CONFIRMED WITH HOTEL" wherever an answer is missing.
Owner: Member 4 (hotel liaison). Fill "Confirmed answer" and "Decision" when the hotel replies.

| # | Question | Why it matters | Who answers | Confirmed answer | Resulting decision |
|---|----------|----------------|-------------|------------------|--------------------|
| 1 | Exact hotel name, logo and brand colours? | Header, footer, titles (`HOTEL_NAME`, `Logo.tsx`) | Hotel manager | | |
| 2 | Photos of the hotel and each room type? | Hero, room cards, Gallery (`HERO_IMAGE_URL`, `imageUrls`) | Hotel manager | | |
| 3 | Currency for prices? | Price display (`CURRENCY_CODE`) | Hotel manager | | |
| 4 | Cancellation policy (deadline, fee, refund)? | Cancel screen text (`CANCELLATION_POLICY_TEXT`) and API rule | Hotel manager | | |
| 5 | Can prices be seen before login? | Search/Rooms pages | Hotel manager | | |
| 6 | Address, phone, email, map link? | Footer and Contact (`CONTACT`) | Hotel manager | | |
| 7 | Real list of facilities and services? | Facilities page (`FACILITIES`, `CONTENT_CONFIRMED`) | Hotel manager | | |
| 8 | Room sizes, bed types, amenities per room type? | Room details | Reception | | |
| 9 | Check-in and check-out times? | Booking and confirmation text | Reception | | |
| 10 | Is a confirmation email wanted (FR-08)? | Confirmation page text, Member 2 work | Hotel manager | | |
| 11 | Privacy policy text and languages needed? | Footer links, languages | Hotel manager | | |
| 12 | Password reset / change allowed for guests? | Profile page; endpoint missing from API contract | Hotel + Member 2 | | |
