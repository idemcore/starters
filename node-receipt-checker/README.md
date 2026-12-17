# Node receipt checker

Check an Idemcore receipt offline and get `PASS` or `FAIL`. The checks run on your machine with [`@idemcore/sdk`](https://www.npmjs.com/package/@idemcore/sdk) 0.5.0: signature (L1), token-log chain (L2) and, when the bundle carries them, the question, salt and answer against the receipt's commitments (disclosure). No API key and no network are needed.

[Tiếng Việt](#tiếng-việt)

## Prerequisites

- Node.js 20 or newer and npm
- No API key. If you later fetch receipts from the API yourself: New API keys start with `idc_live_`. Older keys that start with `ick_` keep working.

## Setup

```sh
cd node-receipt-checker
npm ci
```

## Run

Check the bundled synthetic sample. It is signed with a public test key, so pass that key:

```sh
npm run sample
# same as: node check.mjs samples/synthetic-receipt.json --key samples/test-key.jwk.json
```

Check your own bundle, for example one saved by the Python chatbot with `--save` or downloaded from the Next.js chatbot. Without `--key` the bundled production signing key is used:

```sh
node check.mjs path/to/bundle.json
```

A bundle is a JSON file with `receipt` and, optionally, `log_text`, `messages`, `salt_b64u`, `output_token_ids` and `output_text`. A bare receipt JSON also works (L1 check). Exit code: 0 PASS, 1 FAIL, 2 usage or file error.

## Expected output

```text
receipt    rcpt_000000000000000000000056
version    r6-draft
model      example-model
issued     2026-12-07T14:00:00.000Z
log chain  6321184dd0b3123ad49c188a7ffa2f2e89c5365322963c2d7f9bf86ed66dbe46
L1         PASS
L2         PASS
disclosure PASS
PASS
```

`samples/tampered-receipt.json` has a changed answer and prints `disclosure FAIL` and `FAIL`.

## Cross-check with the open verifier

The same bundle can be checked with the open Python verifier [`idemcore-verify`](https://pypi.org/project/idemcore-verify/) 0.5.1. It checks the receipt fields, the signature and the log chain; the disclosure check is done by `check.mjs`. Its `receipt` command for r6-draft receipts is experimental:

```sh
pip install "idemcore-verify[receipt]==0.5.1"
python3 -m idemcore_verify receipt --experimental-r6 samples/synthetic-receipt.json --key samples/test-key.jwk.json
```

## Tests and lint

```sh
npm run lint
npm test
```

## Troubleshooting

- `L1 FAIL` with `unknown key_id`: the receipt was not signed by a key you trust. For the sample, pass `--key samples/test-key.jwk.json`. For real receipts, upgrade `@idemcore/sdk` or pass the live key set saved from `GET https://api.idemcore.net/v1/keys`.
- `L2 FAIL`: the log does not match the receipt's `log_chain`; the log or the receipt was changed.
- `disclosure FAIL`: the question, salt or answer text in the bundle is not what the receipt commits to.
- `usage: ...` (exit 2): pass exactly one bundle path.

## Tiếng Việt

Kiểm tra biên nhận (receipt) Idemcore offline và nhận kết quả `PASS` hoặc `FAIL`. Việc kiểm tra chạy trên máy bạn bằng [`@idemcore/sdk`](https://www.npmjs.com/package/@idemcore/sdk) 0.5.0: chữ ký (L1), chuỗi log token (L2) và, nếu gói có kèm, câu hỏi, salt và câu trả lời so với cam kết trong biên nhận (disclosure). Không cần khóa API, không cần mạng.

### Yêu cầu

- Node.js 20 trở lên và npm
- Không cần khóa API. Nếu sau này bạn tự lấy biên nhận từ API: Khóa API mới bắt đầu bằng `idc_live_`. Khóa cũ bắt đầu bằng `ick_` vẫn dùng được.

### Cài đặt

```sh
cd node-receipt-checker
npm ci
```

### Chạy

```sh
npm run sample                      # mẫu tổng hợp, ký bằng khóa test công khai
node check.mjs path/to/bundle.json  # gói của bạn; không có --key thì dùng khóa ký production đi kèm
```

Mã thoát: 0 là PASS, 1 là FAIL, 2 là sai cú pháp hoặc lỗi file.

### Kết quả mong đợi

Như phần Expected output ở trên: mã biên nhận, ngày, log chain, rồi `PASS` cho L1, L2, disclosure và dòng cuối `PASS`. File `samples/tampered-receipt.json` có câu trả lời bị sửa nên in `disclosure FAIL` và `FAIL`.

### Kiểm tra chéo bằng verifier mở

```sh
pip install "idemcore-verify[receipt]==0.5.1"
python3 -m idemcore_verify receipt --experimental-r6 samples/synthetic-receipt.json --key samples/test-key.jwk.json
```

Lệnh này kiểm tra các trường của biên nhận, chữ ký và log chain; phần disclosure do `check.mjs` kiểm tra.

### Test và lint

```sh
npm run lint
npm test
```

### Xử lý sự cố

- `L1 FAIL` với `unknown key_id`: biên nhận không được ký bằng khóa bạn tin cậy. Với file mẫu, thêm `--key samples/test-key.jwk.json`.
- `L2 FAIL`: log không khớp `log_chain` của biên nhận; log hoặc biên nhận đã bị sửa.
- `disclosure FAIL`: câu hỏi, salt hoặc câu trả lời trong gói không đúng với cam kết của biên nhận.
- `usage: ...` (mã 2): truyền đúng một đường dẫn tới gói.

## License

Apache-2.0. See [LICENSE](LICENSE).
