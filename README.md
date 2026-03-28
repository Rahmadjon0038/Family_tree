# Premium Developer Portfolio (Next.js)

Single-page modern developer portfolio built with **Next.js App Router**, **JavaScript**, and **Tailwind CSS**.

## Features

- Dark premium UI (`#0B0F19`) with indigo/cyan glow effects
- Glassmorphism floating navbar
- Centered hero section and smooth section scrolling
- Sections: About, Skills, Projects, Services, Contact, Footer
- Responsive card-based layouts
- 3-language support with Context API + JSON dictionaries:
  - English
  - Uzbek Latin
  - Uzbek Cyrillic

## Stack

- Next.js (App Router)
- React (JavaScript only)
- Tailwind CSS v4

## Run Locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Structure

- `app/` - App Router pages, layout, global styles
- `components/` - Reusable UI sections
- `context/LanguageContext.js` - Locale state with Context API
- `messages/*.json` - Translation dictionaries
