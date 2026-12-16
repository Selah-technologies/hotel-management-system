# Staff dashboard: demo script

About 11 minutes. The app runs on sample data (see "Honest answers"). Refreshing the page resets the sample data.

Start: `npm run dev --workspace @hms/staff`, open http://localhost:5174, sign in with a demo role button on the login page. Switch role any time with **Demo role** in the top bar.

## 1. Receptionist: the front desk (4 min)

1. **Dashboard.** Four number cards: arrivals today, departures today, rooms to clean, rooms occupied. Point at "Front desk": each row has the room, the guest, the dates and a **Check in** / **Check out** button right there. The "ready" tag says whether the room is clean.
2. Press **Check in** on an arrival. The row moves and the numbers change.
3. **Reservations.** Search and filter. Open one: status, rooms, dates.
4. **New reservation.** Leave the name empty and press Save: the message appears and the cursor jumps to the problem. Then book room 101 for tonight (it works), and say: the system checks the room is free and not blocked for maintenance when you save.
5. **Guests.** Search a name. Add a guest with an email that already exists: the form shows the server's message and keeps what you typed.
6. **Invoices.** Open an open (Draft) invoice. Press **Add charge**, pick a service and a quantity: a new line appears and the total grows. Press **Record payment**, enter an amount and a method: a new row appears in "Payments and refunds" and the balance goes down. Say: a payment is never edited, only added.
7. Point at the sidebar: no Users, Settings or Audit for this role, and no **Refund** button on invoices.

## 2. Housekeeping: a role that sees very little (1 min)

1. Switch to Housekeeping. The sidebar is short, with no Invoices.
2. **Housekeeping.** Big buttons: **Start cleaning**, then **Mark as done**.
3. **Maintenance.** This role can report a problem but cannot see the full list.
4. Type `/reservations` in the address bar: "not allowed". Say: the screens hide what a role should not use, **and the backend enforces the real rules**.

## 3. Manager: oversight and money (3 min)

1. Switch to Manager. **Maintenance** shows the whole list, open work first. Report an issue on room 101, tick "cannot be sold", pick dates: the red box lists the reservations that overlap and says nothing was cancelled.
2. Press **Resolve** on a blocked item: the room becomes Dirty, so it is cleaned before it is sold again.
3. **Room types** (rates): change a rate and save. Say: the new rate applies to future bookings, existing ones keep their price.
4. **Services:** add a service or switch one off. Say: switching off keeps old invoices correct.
5. **Invoices.** Open `INV-SAMPLE-0003` (paid 100.00). Press **Refund**, leave the reason empty: the message appears. Enter a reason and an amount of 30: the refund row appears in red, and the balance due goes up. Try an amount above what was paid: it is refused.
6. **Reports.** Open **Occupancy**: change the dates, watch the numbers and bars change. Open **Cancellations and no-shows**. **Revenue** says it is not available yet (needs the hotel's money rules).
7. Point at the sidebar: no Users, Settings or Audit.

## 4. Admin: everything (3 min)

1. Switch to Admin. **Rooms:** press **Add room**, fill it in, save. Press **Edit** on a room and change its notes.
2. **Users:** add an account, deactivate one. Say: accounts are deactivated, never deleted, so old records keep their history.
3. **Settings:** change check-out time and save. Say: policy numbers live in settings, not in the code.
4. **Audit log:** the refund and the payment you made earlier are at the top (`payment.refund`, `payment.record`). Open "Show details" to see the amount and the reason. Say: the list is read-only, and every money action leaves a row.

## Honest answers (if a judge asks)

- **Is it connected to the real backend?** Not yet. Every screen runs on clearly marked sample data. The code has one switch (`USE_SAMPLE_DATA` in `config.ts`) and one place per screen that talks to the API, so connecting is a small, planned step.
- **Is the role check secure?** The screens hide what a role should not use, which is about usability. The backend must enforce every rule.
- **Where do the numbers come from?** Occupancy follows the handbook's formula: sold room-nights divided by available room-nights, computed here from the sample reservations.
- **Who approves a refund? What is the tax rate?** Not decided yet. These are marked "to be confirmed with the hotel" on screen. We did not invent hotel policy.
- **Why is Revenue missing?** It needs the hotel's rules for tax and payments. We show "not available yet" instead of made-up numbers.
- **Colours and wording?** One set of button styles, tables and badge colours across all screens. Green = ready, done or paid, blue = occupied, orange = not started or issued, yellow = in progress or draft, red = urgent. The text always shows too, not only colour.

## If something goes wrong

- A screen looks stuck: refresh the page (the sample data resets, your role stays).
- Wrong role: use **Demo role** in the top bar.
- The page is blank: stop the dev server (Ctrl+C), run `npm run dev --workspace @hms/staff` again.