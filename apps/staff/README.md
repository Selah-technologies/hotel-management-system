# Staff dashboard (`@hms/staff`)

The screens hotel staff use every day: front desk, housekeeping, maintenance, reports and administration. Built with React, TypeScript, Vite and Tailwind. Part of the Hotel Management System monorepo.

## Run it

From the repository root:

```bash
npm install
npm run dev --workspace @hms/staff        # http://localhost:5174
npm run typecheck --workspace @hms/staff  # TypeScript check
npm run build --workspace @hms/staff      # production build
```

## Sample data or the real API

The app currently runs on **sample data**. The switch is `USE_SAMPLE_DATA` in `src/config.ts`. Every screen shows a notice while it is on, and no sample value is real hotel data.

Only the files in `src/api/` know the difference. Each function there returns sample data when the switch is on, and calls the real endpoint when it is off. Screens never call the network themselves.

## Roles

There are four roles: Admin, Manager, Receptionist, Housekeeping. The menu, the route guards and the buttons follow the permission table in `src/auth/standInUser.ts`, copied from the team handbook (TO BE CONFIRMED WITH HOTEL).

These checks only make the app easier to use. **The backend enforces who may do what.**

Sign-in is a stand-in: the login page offers one button per role, and the top bar has a **Demo role** switcher. Real login (`/api/auth/me` and the session) is part of integration.

## Screens

| Screen | Roles |
|---|---|
| Dashboard | All (content follows the role) |
| Reservations, New reservation | Receptionist, Manager (view), Admin |
| Check-in / out | Receptionist, Admin |
| Guests | Receptionist, Manager (view), Admin |
| Rooms | Receptionist, Manager, Admin |
| Housekeeping | All (Housekeeping sees its own tasks) |
| Maintenance | All can report; Manager and Admin manage |
| Reports (Occupancy, Cancellations; Revenue not available yet) | Manager, Admin |
| Users, Settings, Audit log | Admin |

The exact permission for each screen is in the code. Check `src/auth/standInUser.ts` and `src/routes.tsx` if this table and the app ever disagree.

## Folders (`src/`)

| Folder | What lives there |
|---|---|
| `types/` | The shape of each kind of data |
| `mocks/` | Sample data, plus imitations of backend rules (for example, a duplicate email gives 409) |
| `api/` | One function per endpoint. The only place that knows sample from real |
| `hooks/` | Loading helpers such as `useLoad` |
| `pages/` | One file per screen (`pages/reports/` for report bodies) |
| `components/` | Shared pieces: `Button`, `FormField`, table styles, badges, layout |
| `lib/` | Plain functions: dates, stay wording, occupancy calculation |
| `auth/` | Roles, permissions, the stand-in sign-in |

## Look and wording

One set of button styles, tables and badge colours on every screen. Green = available, ready or done. Blue = occupied or confirmed. Orange = dirty or not started. Yellow = in progress. Red = urgent or a problem. Grey = closed. Text is always shown with the colour.

Wording: "check-in" and "check-out" as nouns, "check in" and "check out" as verbs. A single date reads "Dec 5, 2026". A range reads "Dec 3 to Dec 5, 2026".

## Still assumed (not confirmed)

**With the backend team (Member 2):**
- Response shapes and request bodies of the endpoints behind every screen, in particular `/staff/users`, `/staff/settings`, `/staff/audit-logs`, `/staff/maintenance`, and the check-in and check-out calls
- Error code names such as `ROOM_UNAVAILABLE`, `VALIDATION_ERROR`, `DUPLICATE_EMAIL`, `INVALID_STATE`
- How a new staff account gets its first password
- Which reports endpoint returns what, and whether reservations record when they were cancelled
- How a housekeeper gets a room list without the `rooms.view` permission

**With the hotel:**
- The permission table, every value in Settings, and the cancellation and tax rules
- Whether out-of-service rooms count as available in occupancy, and whether PENDING bookings count as sold
- Revenue: invoices, payments and how revenue is counted
- Which time zone audit times should show

Search the code for `TO BE CONFIRMED` to see every place.

## Connecting to the real backend (planned)

1. Start the backend and check the real response of one endpoint.
2. Turn `USE_SAMPLE_DATA` off and compare the real shapes with `src/types/`.
3. Replace the stand-in sign-in with the real login and `/api/auth/me`.
4. Check cross-origin settings (CORS) between the dashboard and the API.
5. Go through the screens role by role.

## Git conventions

Branch from `develop` as `feature/<task>`, open a pull request into `develop`, get a review. Commit messages look like `type(scope): summary (requirement id)`, for example `feat(staff): add audit log screen with sample data (FR-25)`.
## Screens by role

| Screen | Admin | Manager | Receptionist | Housekeeping |
|---|---|---|---|---|
| Dashboard, Reservations, Check-in/out, Guests | yes | yes | yes | no |
| Rooms (add, edit) | yes | view | view | no |
| Room types and rates | yes | yes | no | no |
| Services (catalog) | yes | yes | no | no |
| Invoices (view) | yes | yes | yes | no |
| Add charge, record payment | yes | no | yes | no |
| Refund | yes | yes | no | no |
| Housekeeping | yes | yes | yes | own rooms |
| Maintenance | yes | full list | report | report |
| Reports | yes | yes | no | no |
| Users, Settings, Audit log | yes | no | no | no |

This table is the screens' convenience view. The backend enforces the real rules. Rows marked "view" or "yes" can differ slightly from the permission matrix in `src/auth/standInUser.ts`, which is the source of truth for this app.

## Money screens (sample data)

- A payment or refund is a new row. Nothing already recorded is edited or deleted.
- A refund needs a reason and cannot be more than the amount paid.
- Payments and refunds also write rows in the Audit log (sample mode shows them straight away).
- Invoice paths, request bodies, error codes and audit action names are ASSUMED, TO BE CONFIRMED WITH MEMBER 2.
- Tax rate, who approves refunds and the payment methods are TO BE CONFIRMED WITH HOTEL.
