# Photo credits

Every photo on the site lives in `public/images/`. This file records where each
one came from, so it can be credited or replaced later.

All images were cropped to fit their slot, resized and re-saved as JPEG. That
process also removes hidden metadata (camera model, date and GPS location).

## Photos supplied by Events by C

| File | Used on |
| --- | --- |
| `hero-ballroom-set.jpg` | Home page hero |
| `wedding-just-married-cart.jpg` | Home page, Wedding Coordination card |

These are the owner's own photos, so no attribution is needed. The originals were
re-saved with their location data removed; keep it that way if you swap them.

## Stock photos from Pexels

Pexels photos are free to use, including commercially, with no attribution
required. Credit is optional but appreciated. Licence:
<https://www.pexels.com/license/>

| File | Used on | Photo | Photographer |
| --- | --- | --- | --- |
| `services-wedding-table-setting.jpg` | Services page, Wedding Coordination | [Candles on a Table During Wedding Celebration](https://www.pexels.com/photo/candles-on-a-table-during-wedding-celebration-19986488/) | [Jonathan Borba](https://www.pexels.com/@jonathanborba/) |
| `corporate-banquet-hall.jpg` | Home page, Corporate Events card | [Elegant Hotel Banquet Hall with Chandeliers](https://www.pexels.com/photo/elegant-hotel-banquet-hall-with-chandeliers-37240724/) | [Kevin Early](https://www.pexels.com/@kevin-early-492318467/) |
| `services-corporate-event-space.jpg` | Services page, Corporate Events | [Spacious Banquet Hall of a Luxury Restaurant](https://www.pexels.com/photo/spacious-banquet-hall-of-a-luxury-restaurant-17057001/) | [Matheus Bertelli](https://www.pexels.com/@bertellifotografia/) |
| `milestone-champagne-toast.jpg` | Home page, Milestone Celebrations card | [Close-up Shot of Hands Having a Toast Using a Glass of Champagne](https://www.pexels.com/photo/close-up-shot-of-hands-having-a-toast-using-a-glass-of-champagne-5834736/) | [Tima Miroshnichenko](https://www.pexels.com/@tima-miroshnichenko/) |
| `services-milestone-birthday-candles.jpg` | Services page, Milestone Celebrations | [Lighting Birthday Cake Candles for Celebration](https://www.pexels.com/photo/lighting-birthday-cake-candles-for-celebration-41394396/) | [Alexander Mass](https://www.pexels.com/@rebornfilmes/) |
| `about-bartender-pouring.jpg` | About page and the home page About section | [Man in White Long Sleeve Shirt Pouring Wine on Clear Wine Glass](https://www.pexels.com/photo/man-in-white-long-sleeve-shirt-pouring-wine-on-clear-wine-glass-4667026/) | [cottonbro studio](https://www.pexels.com/@cottonbro/) |

## Notes

- `about-bartender-pouring.jpg` is a stock photo of a bartender, chosen to
  illustrate the founder story ("I started out serving and bartending"). It is
  **not** a photo of the founder. Replace it with a real portrait or working
  photo when you have one.
- Alt text for every image is written in `src/lib/site.ts` (the `image`,
  `sectionImage` and `photos` entries), next to the image it describes.
- To swap a photo: drop the new file into `public/images/`, then change its
  `src` (and `alt`) in `src/lib/site.ts`. Crop it to the same shape first
  (4:5 portrait for cards and sections, 3:2 landscape for the hero).
