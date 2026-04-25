# DarshSpace

DarshSpace is a modern interior design platform for Darshit, focused on premium home, office, and renovation experiences. The app includes a full-screen visual homepage, filterable portfolio, interactive 3D room preview, AI-style room suggestion workflow, service packages, founder profile, consultation booking, authentication, saved favorites, and a user preference dashboard.

## Key Technologies

- TanStack Start with TanStack Router
- React 19 and TypeScript
- Tailwind CSS 4 with custom global styling
- Three.js for the interactive room preview
- Netlify Forms for appointment booking
- Netlify Identity for login and signup
- Netlify Functions with Netlify Blobs for saved design preferences

## Local Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

For local Netlify feature emulation, use Netlify Dev:

```bash
netlify dev
```

Netlify Identity and Blobs are used for account-backed dashboard data. Booking submissions are detected through `public/__forms.html` and submitted from the React booking form.
