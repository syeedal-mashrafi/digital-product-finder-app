# Digital Product Finder

Digital Product Finder takes your skills, interests, past work, weekly hours, and budget and uses a free Gemini text model to suggest 5 tailored digital product ideas. It scores each idea across four criteria out of 20, ranks them from highest to lowest in a comparison table, and highlights your top pick with concrete first steps.

## Main Features

- **Profile intake form**: Enter your skills, interests, past work, hours per week, and budget (USD), then click **Find my products** to generate 5 ideas.
- **Ranked comparison table**: Scores each idea from 1 to 5 for **Skill match**, **Likely demand** (labeled as an AI estimate to verify), **Competition** (5 = low competition, labeled as an AI estimate to verify), and **Ease of creation**, with a **Total** out of 20 sorted highest to lowest.
- **Expandable idea details**: Click any table row to inspect why the product fits your profile and a concrete step to verify demand and competition.
- **Top pick section**: Highlights the highest-scoring idea below the table (breaking ties by highest skill match) along with its target audience, fit explanation, and 3 first steps.
- **Sortable columns and local persistence**: Sort by any score column and keep your latest inputs and ranked results saved in browser storage across refreshes.
- **Free text model only**: Runs server-side with `gemini-helium` and uses no image generation models.

## Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the project root (you can copy `.env.example`) and add your own Gemini API key:
   ```env
   GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   ```
   **Note:** You must provide your own Gemini API key in a `.env` file for the server to generate ideas. Keep your key private and never commit `.env` to version control.
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.

Built with Google AI Studio (Gemini) using natural-language prompts. I planned the features, tested the results, and directed the changes. Demand and competition scores are AI estimates, not market data.
