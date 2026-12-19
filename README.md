# My College Cookbook

Turn whatever's in your dorm fridge into a real recipe. Add the ingredients you have, click **Generate Recipe**, and get a quick, budget-friendly meal written for a small college kitchen.

**Live site:** [ai-college-cookbook.vercel.app](https://ai-college-cookbook.vercel.app)

![Generating a recipe from egg, flour, honey, and vanilla](src/screenshots/home-honey-pancake.png)

## Features

- **Ingredient tags:** type an ingredient and press Enter or comma to add it; click × or press Backspace to remove one.
- **AI recipe generation:** sends your ingredients to Google's Gemini API and returns a recipe with a name, a short description, measured ingredients, and numbered steps.
- **Written for college cooking:** recipes stick to the ingredients you have plus basic pantry staples, use simple equipment, and aim for about 30 minutes or less.
- **Saved recipes page:** save recipes you like and flip through them with prev/next, or delete ones you don't want.
- **Auto-fitting titles:** long recipe names shrink to fit their card.
- **Friendly errors:** clear messages when the server can't be reached or the free API limit is hit.

## Screenshots

| Generate a recipe | Saved recipes |
| --- | --- |
| ![Buffalo cream cheese pancakes generated on the home page](src/screenshots/home-buffalo-pancakes.png) | ![Buffalo cream cheese pancakes on the saved recipes page](src/screenshots/saved-buffalo-pancakes.png) |
| ![Honey vanilla skillet pancake generated on the home page](src/screenshots/home-honey-pancake.png) | ![Honey vanilla skillet pancake on the saved recipes page](src/screenshots/saved-honey-pancake.png) |

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React, Vite, CSS |
| Backend | Node.js serverless function on Vercel |
| AI | Google Gemini API (structured JSON output) |
| Hosting | Vercel |

## How it works

```
Browser (React)  ──POST /api/recipes/generate──►  Vercel serverless function  ──►  Gemini API
                 ◄──────── recipe JSON ──────────  (validates input + output)
```

1. The React app sends only the ingredient list to `/api/recipes/generate`.
2. The serverless function (`api/recipes/generate.js`) checks the input, adds the recipe-writing instructions, and calls Gemini with a JSON schema so the answer always has the same shape.
3. The function validates Gemini's response and sends back:

   ```json
   {
     "name": "Honey Vanilla Skillet Pancake",
     "description": "A sweet, fluffy treat made in minutes with just a few basic ingredients.",
     "ingredients": ["1 large egg", "1/2 cup flour", "2 tbsp honey"],
     "instructions": ["Whisk the egg, honey, vanilla, and water together in a small bowl."]
   }
   ```

The Gemini API key lives only on the server as an environment variable, so it's never sent to the browser.

## Project structure

```
ai-recipe-cookbook/
├── api/
│   └── recipes/
│       └── generate.js     # Serverless endpoint that calls Gemini
├── public/
├── src/
│   ├── assets/             # Background and food images
│   ├── screenshots/        # Images used in this README
│   ├── App.jsx             # Main app: home page and saved recipes page
│   ├── App.css             # Styles
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Running it locally

**You'll need:** Node.js, a free [Vercel](https://vercel.com) account, and a free Gemini API key from [Google AI Studio](https://aistudio.google.com).

1. **Clone and install**

   ```bash
   git clone https://github.com/sasyarreddy/ai-college-cookbook.git
   cd ai-college-cookbook
   npm install
   ```

2. **Link to a Vercel project**

   ```bash
   npx vercel login
   npx vercel link
   ```

3. **Add your Gemini key and pull it into `.env.local`**

   ```bash
   npx vercel env add GEMINI_API_KEY
   npx vercel env pull
   ```

   Or create `.env.local` yourself:

   ```
   GEMINI_API_KEY=your-key-here
   ```

   `.env.local` is gitignored. Never commit it.

4. **Start the app**

   ```bash
   npx vercel dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

   Use `npx vercel dev`, not `npm run dev`: Vite alone serves the frontend but not the `api` folder, so Generate Recipe won't work.

## Environment variables

| Name | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Your Gemini API key from Google AI Studio |
| `GEMINI_MODEL` | No | Gemini model to use. Defaults to `gemini-flash-latest` |

## Deploying

The project deploys to Vercel. Add `GEMINI_API_KEY` under **Project Settings → Environment Variables**, then either connect the GitHub repo (every push redeploys) or run:

```bash
npx vercel deploy --prod
```

## Limitations

- **Saved recipes aren't stored yet:** they live in memory and clear when you refresh the page.
- **Free API limits:** Gemini's free tier allows a limited number of requests per minute, so heavy use may show a "wait a minute and try again" message.

## Ideas for later

- Keep saved recipes between visits (browser storage or a database)
- Dietary filters like vegetarian or dairy-free
- Show the recipe as it's being written (streaming)