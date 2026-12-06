# Your Name — Portfolio

A responsive, static portfolio made for GitHub Pages. No build step or framework required.

## Personalize it

1. Replace **Your Name**, **YN**, and the sample contact/social links in `index.html` and `projects/index.html`.
2. In `app.js`, set `githubUser` and `repository` to your GitHub username and repository name. The project editor button links to `projects.json` on the `main` branch.
3. Replace the example projects in `projects.json` with your own. Edit the descriptions, URLs, years, category, and one of `sage`, `peach`, `lilac`, or `blue` for the card color. `symbol` is a single character or short mark.
4. In repository Settings → Pages, publish from your chosen branch (the repository root).

## Add a project later

On the Projects page, click **＋ Add a project**. GitHub will ask you to sign in if needed and will only allow people with repository write access to save. Add an object to the JSON list, commit the change, and GitHub Pages will publish it. For example:

```json
{
  "title": "A project name",
  "category": "WEB DESIGN",
  "year": "2026",
  "description": "A short, clear description of what you made.",
  "url": "https://example.com",
  "color": "sage",
  "symbol": "✳"
}
```

Keep commas between entries in the JSON list. The first two projects also appear on the home page.
