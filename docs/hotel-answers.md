# Hotel answers

Questions for the hotel. The web app shows "TO BE CONFIRMED WITH HOTEL" wherever an answer is missing.
Owner: Member 4 (hotel liaison). Fill "Confirmed answer" and "Decision" when the hotel replies.

| # | Question | Why it matters | Who answers | Confirmed answer | Resulting decision |
|---|----------|----------------|-------------|------------------|--------------------|
| 1 | Exact hotel name, logo and brand colours? | Header, footer, titles (`HOTEL_NAME`, `Logo.tsx`) | Hotel manager | | |
| 2 | Photos of the hotel and each room type, and permission to publish them? | Hero, room cards, Gallery (`LOCAL_PHOTOS`, `public/images/README.md`) | Hotel manager | | |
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
| 13 | Does the hotel have Telebirr and CBE Birr merchant accounts? Who applies, and who receives the keys? | Online payment cannot go live without them (`docs/payments-contract.md`) | Hotel manager / finance | | |
| 14 | Is a room held while payment is pending, and for how long? | Pay screen wording, backend rule | Hotel manager | | |
| 15 | Refund rule when a paid reservation is cancelled? | Cancel screen, `REFUNDED` status | Hotel manager / finance | | |
| 16 | Receipts or invoices to guests after payment? | Confirmation page, Member 2 work | Hotel finance | | |
| 17 | May we show the Telebirr and CBE Birr logos? Official artwork? | Pay screen (names only today) | Providers via hotel | | |
