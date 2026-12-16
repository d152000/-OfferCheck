# OfferCheck

Divya • Business analytics portfolio

A student gets a recruiting message. Which requests deserve a second look before replying? This browser demo highlights specific phrases, compares similar sentences and checks the sender’s domain against a separately sourced employer website. It cannot authenticate a recruiter or verify a job.

## Run the demo

From the extracted project folder, run `python -m http.server 8000 --directory docs` and open http://localhost:8000 in a modern browser. On Windows, use `py` if needed. Try the mixed PDF, correct any OCR mistakes, select Check message and review the session dashboard. For a GitHub Pages demo, use the docs directory as the publishing source. The standalone edition omits the hosted account and subscription service. No API key is required.

## Reproduce the evaluation

Run `node evaluation/evaluate.cjs` from the project root using Node.js 20 or later. It runs the same phrase rules and nearest-neighbor model embedded in docs/index.html. Inspect evaluation/messages.json, predictions.csv and scores.csv. A true label means the fictional message warrants a warning. A check counts as flagged if either method returns any match.

| Method | True positives | Misses | False alarms | True negatives | Accuracy | Precision | Recall |
|---|---:|---:|---:|---:|---:|---:|---:|
| Phrase rules |115|135|45|205|64.0%|71.9%|46.0%|
| Text model |53|197|18|232|57.0%|74.6%|21.2%|
| Combined |149|101|63|187|67.2%|70.3%|59.6%|

The combined approach caught 34 additional suspicious examples at the cost of 18 additional false alarms. Negation and paraphrasing remain challenging. The 500 AI-generated test messages come from 50 pairs of suspicious and routine scenarios, each with five formatting or context variants. Variants are correlated. The test was designed with knowledge of the rules. It measures synthetic behavior only. It does not score OCR, employer verification or real-world fraud detection. Before deployment to job seekers, evaluate independently labeled, consented and de-identified examples with entire scenario families held out.

## Implementation

Vanilla JavaScript, English OCR with Tesseract.js, PDF.js, tldts, TF-IDF weighted word overlap with 30 fictional reference examples, session charts and CSV export. Files and message text stay in the browser. The domain comparison uses a public suffix list. A match is inconclusive. Third-party notices are in docs/lib/licenses.txt. Created with ChatGPT assistance.
