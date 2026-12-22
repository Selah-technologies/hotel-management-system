# Photos for the website

Put the hotel's own photos here (best), or free-licence photos you are allowed to use. Check the licence, and
write where each photo came from in docs/hotel-answers.md. TO BE CONFIRMED WITH HOTEL.

| File | Used for | Suggested size |
|------|----------|----------------|
| `hero.jpg` | Home page background | 1920 x 1080, under 400 KB |
| `rooms/standard.jpg` | Standard room card and page | 1200 x 800, under 250 KB |
| `rooms/deluxe.jpg` | Deluxe room | 1200 x 800 |
| `rooms/suite.jpg` | Suite room | 1200 x 800 |

Then open `apps/web/src/config.ts` and set `LOCAL_PHOTOS = true`.
Compress photos first (for example squoosh.app) so pages load fast on mobile data.
