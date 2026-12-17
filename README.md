# Idemcore starters

Small, runnable starter apps for the [Idemcore API](https://idemcore.net/docs). Each folder is self-contained, with pinned dependencies, a lockfile, tests, lint and its own README (English and Vietnamese).

| Starter | Language | Purpose | Needs an API key |
|---|---|---|---|
| [python-chatbot](python-chatbot) | Python 3.9+ | Terminal chatbot; prints and checks the signed receipt of each answer | yes (tests: no) |
| [node-receipt-checker](node-receipt-checker) | Node.js 20+ | Checks a receipt bundle offline and prints PASS or FAIL | no |
| [nextjs-chatbot](nextjs-chatbot) | Next.js / React | Chat page with a receipt view; the key stays on the server | yes (tests: no) |

Packages used: [`idemcore`](https://pypi.org/project/idemcore/) 0.5.0 (Python SDK), [`@idemcore/sdk`](https://www.npmjs.com/package/@idemcore/sdk) 0.5.0 (JS SDK) and, for the optional cross-check, [`idemcore-verify`](https://pypi.org/project/idemcore-verify/) 0.5.1.

API keys are read from `IDEMCORE_API_KEY` (see each `.env.example`). New API keys start with `idc_live_`. Older keys that start with `ick_` keep working. Never commit a key.

Sample data in this repository is synthetic: receipts are signed with a public test key and are not model runs. See [CLEAN_CLONE_REPORT.md](CLEAN_CLONE_REPORT.md) for the clean-clone test of each starter.

## Tiếng Việt

Các ứng dụng mẫu nhỏ, chạy được ngay cho [Idemcore API](https://idemcore.net/docs). Mỗi thư mục độc lập, có phụ thuộc ghim phiên bản, lockfile, test, lint và README riêng (tiếng Anh và tiếng Việt). Khóa API đọc từ `IDEMCORE_API_KEY` (xem `.env.example`). Khóa API mới bắt đầu bằng `idc_live_`. Khóa cũ bắt đầu bằng `ick_` vẫn dùng được. Không bao giờ commit khóa. Dữ liệu mẫu là dữ liệu tổng hợp, ký bằng khóa test công khai.

## License

Apache-2.0. See [LICENSE](LICENSE).
