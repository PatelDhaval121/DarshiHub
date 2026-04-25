# AGENTS.md

This project is the DarshSpace interior design platform for Darshit. It is built with TanStack Start, React, TypeScript, Tailwind CSS, Netlify Forms, Netlify Identity, Netlify Functions, Netlify Blobs, and Three.js.

## Architecture

- `src/routes/__root.tsx` defines the document shell and SEO metadata.
- `src/routes/index.tsx` contains the primary DarshSpace experience: hero, portfolio, 3D preview, AI suggestion workflow, services, about, booking, authentication, favorites, and dashboard preferences.
- `src/styles.css` contains the global design system, responsive layout rules, animations, dark mode tokens, and component styling.
- `netlify/functions/design-profile.mts` stores and retrieves authenticated user favorites/preferences with Netlify Blobs.
- `public/__forms.html` is the static Netlify Forms detection skeleton for the booking form.
- `public/` contains static assets served by the app.

## Netlify Features

- Appointment booking uses Netlify Forms. The React form posts URL-encoded data to `/__forms.html`; keep the fields in `public/__forms.html` synchronized with the React form.
- Authentication uses `@netlify/identity`. Account features should continue to use this package rather than deprecated Identity clients.
- Persistent dashboard data uses Netlify Blobs through a Netlify Function at `/api/design-profile`. Do not add external databases for simple saved favorites or preference data.

## Coding Conventions

- Use TypeScript and keep route components in `src/routes`.
- Prefer existing CSS variables in `src/styles.css` for colors and theme changes.
- Keep the visual language neutral and premium: white, beige, off-black, and soft gold accents.
- Use Lucide icons for controls and actions when available.
- For new persistent data, use Netlify platform primitives.
- For new forms in this TanStack/SSR app, add a static detection skeleton in `public/` and submit with AJAX.

## Non-Obvious Decisions

- The portfolio, dashboard, and booking features are implemented as sections on the primary route to keep the first user experience fast and cohesive.
- The 3D room preview uses Three.js directly instead of a static illustration so wall colors, furniture tones, and layout changes update interactively.
- The AI design suggestion feature currently presents a front-end upload and deterministic design guidance pattern. A production LLM/image analysis endpoint can be added later behind a Netlify Function.
