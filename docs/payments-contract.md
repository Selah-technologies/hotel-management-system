# Online payment (Telebirr and CBE Birr): web side and what we need from others

Status: PROPOSAL. Written by Member 4 (website). Nothing here is confirmed by the hotel, the payment providers or Member 2.

## 1. Decision needed first: D-05
The handbook decision D-05 says "no online payment". The team now wants Telebirr and CBE Birr on the website.
Someone must record the new decision in `docs/decisions/` (new file, for example `D-12-online-payment.md`).
Until then the web app has a switch: `ONLINE_PAYMENT_ENABLED` in `apps/web/src/config.ts`.

## 2. Rules the web app follows (handbook: backend is the authority for prices and payment status)
- The web app never sends an amount. The backend uses the reservation total.
- The web app never decides that a payment worked. It reads `paymentStatus` on the reservation.
- No card or wallet PIN is ever typed into our pages. The guest approves on their own phone or on the provider's page.
- The browser never holds provider keys or secrets. All of that lives in Member 2's API.

## 3. Endpoint proposal (Member 2)
`POST /api/me/reservations/{id}/payments`   body: `{ "method": "TELEBIRR" | "CBE_BIRR", "phone": "0912345678" }`
- Only for the logged-in customer's own CONFIRMED reservation (another customer's id gives 404).
- Response `{ data: { id, method, status: "PENDING", checkoutUrl: string | null } }`.
  - `checkoutUrl` set: the web app sends the guest there, and the provider returns them to `/booking/{id}/pay`.
  - `checkoutUrl` null: the guest approves on their phone, and the page waits.
- Errors: 400 bad phone (with `details.phone`), 404, 409 already paid or pending, 422 reservation not payable.
- The result arrives at the backend from the provider (callback or webhook, signature checked). The backend then sets
  `Reservation.paymentStatus` to `PAID` or `FAILED`.
- `GET /api/me/reservations/{id}` must return `paymentStatus` (`UNPAID | PENDING | PAID | FAILED | REFUNDED`) and `totalAmount`.
  The pay page asks for it every 3 seconds while `PENDING`.

## 4. What only the hotel and the providers can give us (also in `docs/hotel-answers.md`)
- A merchant account with Telebirr and with CBE Birr, and each provider's integration documents, test environment and keys.
- Which style each provider uses (redirect or phone approval). The web app supports both.
- Whether a room is held while payment is pending, and for how long.
- Refund rule when a paid reservation is cancelled (`REFUNDED` exists in the types; the rule is the hotel's).
- Currency (the site assumes ETB), receipts or invoices, and any provider fees.
- Provider logos and wording: we need permission and official artwork before showing them. Today the site shows names only.

## 5. How to try the screens today
With `USE_SAMPLE_DATA = true` the payment is pretend: it becomes PAID after 3 seconds.
A phone number ending in `0000` makes it FAIL, so the error screen can be tested.
No money moves and nothing leaves the browser.
