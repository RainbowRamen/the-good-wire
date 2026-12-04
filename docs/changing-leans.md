# Changing an outlet's lean rating

Each outlet has one political lean rating: **left**, **centre**, **right** or **unrated**. The rating belongs to the outlet, not to each story. People can filter by lean in Settings and in the Opinion section. Tapping ⓘ next to a lean label shows why the outlet got that rating.

## Where ratings live

In **`sources.yaml`**, each outlet has three lines:

```yaml
    lean: right
    lean_basis: "Editor's assessment"
    lean_note: "David Farrar's blog; long-time centre-right commentator and pollster."
```

- **`lean`**: `left`, `centre`, `right` or `unrated`. Centre-left counts as `left` and centre-right as `right`, because the filter has three positions; the note keeps the detail.
- **`lean_basis`**: where the rating comes from. Use the rater and date, such as `"MBFC, May 2026"`, or `"Editor's assessment"` when it's your own judgement.
- **`lean_note`**: one or two plain sentences explaining the rating. People see this in the app.

## To change a rating

1. Open `sources.yaml` and find the outlet. Search for its name.
2. Change `lean`, and update `lean_basis` and `lean_note` to match. Always say why: the note is how family members can judge the rating for themselves.
3. Run `npm run sources` to check the file.
4. Ask Claude Code to commit and push. The change shows in the app within a few minutes of the deploy finishing.

## Where ratings come from

- **Media Bias/Fact Check (MBFC)** is the only major rater that covers NZ outlets. We *cite* its ratings with a date; we don't copy its data, because its terms don't allow that.
- **AllSides** and **Ad Fontes** don't cover NZ outlets.
- Blogs and newsletters are mostly **Editor's assessment**, based on who writes them and what they say they stand for.
- **Māori and Pacific outlets are unrated** on purpose. Left/right doesn't describe them well, and no independent rating exists.
- If there isn't enough evidence, use `unrated` with `lean_basis: "Not rated"`.

The full list of ratings, with their notes, is in the app under **Browse → Sources & leans**.
