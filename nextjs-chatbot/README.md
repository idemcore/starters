# Next.js chatbot with a receipt view

A small Next.js (App Router) chat page for the [Idemcore API](https://idemcore.net/docs). The API key stays on the server: the page posts to `/api/chat`, which calls the API with [`@idemcore/sdk`](https://www.npmjs.com/package/@idemcore/sdk) 0.5.0 and checks the receipt locally. Each answer shows its receipt id, model, date, log chain and `PASS`/`FAIL` for L1 (signature), L2 (token-log chain) and disclosure, plus a button to download the receipt bundle for offline checking.

[Tiếng Việt](#tiếng-việt)

## Prerequisites

- Node.js 20.9 or newer and npm
- An Idemcore API key from the console: <https://console.idemcore.net/#/login>. New API keys start with `idc_live_`. Older keys that start with `ick_` keep working.

## Setup

```sh
cd nextjs-chatbot
npm ci
cp .env.example .env      # then put your key after IDEMCORE_API_KEY=
```

`.env` is listed in `.gitignore`. Never commit it, and never expose the key to the browser (no `NEXT_PUBLIC_` prefix).

## Run

```sh
npm run dev                     # development server, then open the URL it prints
# or
npm run build && npm start      # production build
```

## Expected output

After you ask a question, the page shows the answer and a receipt panel:

```text
Receipt        rcpt_...
Model          <model id>
Issued         <date>
Log chain      <64 hex digits>
L1             PASS
L2             PASS
disclosure     PASS
Receipt check  PASS
[Download receipt bundle]
```

The downloaded bundle can be checked offline with the [Node receipt checker](../node-receipt-checker): `node check.mjs rcpt_....json`.

## Tests and lint

The tests call `lib/ask.js` with the real SDK and a mocked `fetch` that serves a synthetic receipt signed by a public test key. No key and no network are needed.

```sh
npm run lint
npm test
npm run build
```

## Troubleshooting

- `IDEMCORE_API_KEY is not set`: create `.env` from `.env.example` and restart `npm run dev`.
- `401`: the key is wrong or revoked. Create a new one in the console.
- `429`: rate or quota limit. Wait and try again.
- `L1 FAIL` with `unknown key_id`: the receipt was signed with a key that is not in the bundled set. Upgrade `@idemcore/sdk`.
- CORS errors: call the API from the server route as this starter does; the API does not accept browser calls from other sites.

## Tiếng Việt

Trang chat Next.js (App Router) nhỏ gọn cho [Idemcore API](https://idemcore.net/docs). Khóa API nằm ở server: trang gửi câu hỏi tới `/api/chat`, route này gọi API bằng [`@idemcore/sdk`](https://www.npmjs.com/package/@idemcore/sdk) 0.5.0 và kiểm tra biên nhận ngay trên server. Mỗi câu trả lời hiện mã biên nhận, model, ngày, log chain và `PASS`/`FAIL` cho L1 (chữ ký), L2 (chuỗi log token) và disclosure, kèm nút tải gói biên nhận để kiểm tra offline.

### Yêu cầu

- Node.js 20.9 trở lên và npm
- Khóa API Idemcore lấy trong console: <https://console.idemcore.net/#/login>. Khóa API mới bắt đầu bằng `idc_live_`. Khóa cũ bắt đầu bằng `ick_` vẫn dùng được.

### Cài đặt

```sh
cd nextjs-chatbot
npm ci
cp .env.example .env      # rồi điền khóa sau IDEMCORE_API_KEY=
```

`.env` đã có trong `.gitignore`. Không commit file này và không đưa khóa ra trình duyệt (không dùng tiền tố `NEXT_PUBLIC_`).

### Chạy

```sh
npm run dev                     # server phát triển, mở URL được in ra
npm run build && npm start      # bản production
```

**Ngôn ngữ giao diện:** trang chat có nút **EN / VI** ở góc trên để chuyển giữa tiếng Anh và tiếng Việt. Lần đầu mở, trang chọn tiếng Việt nếu ngôn ngữ trình duyệt là tiếng Việt, ngược lại chọn tiếng Anh. Lựa chọn được lưu trong trình duyệt. `<html lang>` và tiêu đề trang đổi theo ngôn ngữ đã chọn. PASS/FAIL giữ nguyên ở cả hai ngôn ngữ. Khóa API vẫn chỉ nằm ở server.

### Kết quả mong đợi

Như phần Expected output ở trên: câu trả lời và khung biên nhận với mã `rcpt_...`, ngày, log chain, `PASS` cho L1, L2, disclosure và Receipt check, cùng nút tải gói biên nhận.

### Test và lint

Test gọi `lib/ask.js` với SDK thật và `fetch` giả lập trả về biên nhận tổng hợp ký bằng khóa test công khai. Không cần khóa API, không cần mạng.

```sh
npm run lint
npm test
npm run build
```

### Xử lý sự cố

- `IDEMCORE_API_KEY is not set`: tạo `.env` từ `.env.example` rồi chạy lại `npm run dev`.
- `401`: khóa sai hoặc đã bị thu hồi. Tạo khóa mới trong console.
- `429`: vượt giới hạn tần suất hoặc hạn mức. Đợi rồi thử lại.
- `L1 FAIL` với `unknown key_id`: biên nhận được ký bằng khóa không có trong bộ khóa đi kèm. Nâng cấp `@idemcore/sdk`.
- Lỗi CORS: gọi API từ route phía server như starter này; API không nhận lời gọi từ trình duyệt của site khác.

## License

Apache-2.0. See [LICENSE](LICENSE).
