# Clean-clone test report

Date: 2026-12-17. Tested commit: `503492d53fa6e6693660fc80bbcef259071100b4` (branch `starters-r1`). The commit that adds this report changes no other file.

Method: a fresh clone into a new temporary directory, with empty npm and pip caches and no Idemcore credentials in the environment. Each starter was set up and run by following its README.

Environment: Linux, Python 3.13, Node.js 24, npm 11.

| Starter | Install (lockfile) | Lint | Tests | Run without a key | Result |
|---|---|---|---|---|---|
| python-chatbot | PASS (`pip install --require-hashes -r requirements.txt`, then `requirements-dev.txt`) | PASS (`ruff check`, `ruff format --check`) | PASS (4 tests, mocked API) | exits 2 with the `IDEMCORE_API_KEY is not set` hint (also with an empty `.env`) | PASS |
| node-receipt-checker | PASS (`npm ci`) | PASS (`eslint`) | PASS (4 tests) | `npm run sample` prints `PASS` (exit 0); `samples/tampered-receipt.json` prints `disclosure FAIL` and `FAIL` (exit 1) | PASS |
| nextjs-chatbot | PASS (`npm ci`) | PASS (`eslint`, eslint-config-next) | PASS (3 tests, mocked `fetch`) | `npm run build` PASS; `npm start`: page loads, `/api/chat` answers 500 with the `IDEMCORE_API_KEY is not set` hint | PASS |

Cross-check: `python3 -m idemcore_verify receipt --experimental-r6 samples/synthetic-receipt.json --key samples/test-key.jwk.json` with `idemcore-verify` 0.5.1 prints `OK` (receipt r6-draft, log chain `6321184dd0b3123ad49c188a7ffa2f2e89c5365322963c2d7f9bf86ed66dbe46` recomputed, 15 positions, signature ok).

Packages: `idemcore` 0.5.0 (PyPI), `@idemcore/sdk` 0.5.0 (npm), `idemcore-verify` 0.5.1 (PyPI, cross-check).

Not tested: a live call to the Idemcore API. No API key was used; the chatbots are covered by mocked tests and the documented run steps.

Sample data is synthetic (signed with a public test key, not a model run), taken from the public test vectors of the JS SDK.

Self-verify: clone the branch, then in each folder run the Setup, Tests and lint, and Run steps from its README.
