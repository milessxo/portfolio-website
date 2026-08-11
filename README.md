# Aw Sheng You — Portfolio

Responsive portfolio for a Singapore-based digital designer and developer, built with Next.js, TypeScript, React Three Fiber, and Motion.

## Local development

```bash
npm install
npm run dev
```

Quality checks: `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.

## Replaceable assets

Add the final resume under `public/documents`, project media under `public/images` or `public/video`, and certificate previews under `public/certificates`. Keep the current original abstract FogWorld scene and bundled Poppins font; do not add third-party character likenesses or unlicensed assets.

Set `NEXT_PUBLIC_SITE_URL` to the production Vercel URL before release.

## Contact-form delivery

The contact form sends through Resend when these server-side variables are set.
Copy `.env.example` to `.env.local` for local development and add the same values in Vercel before deployment:

```bash
RESEND_API_KEY=
CONTACT_TO_EMAIL=awshengyou@gmail.com
CONTACT_FROM_EMAIL=
```

Without these values, the form transparently opens a pre-filled email draft instead of pretending that a server-side message was sent.
