# Python chatbot with signed receipts

A terminal chatbot for the [Idemcore API](https://idemcore.net/docs). Each answer is printed with its signed receipt, and the receipt is checked on your machine with the [`idemcore`](https://pypi.org/project/idemcore/) Python SDK 0.5.0: signature (L1), token-log chain (L2) and that the receipt commits to this exact question and answer (disclosure).

[Tiếng Việt](#tiếng-việt)

## Prerequisites

- Python 3.9 or newer
- An Idemcore API key from the console: <https://console.idemcore.net/#/login>. New API keys start with `idc_live_`. Older keys that start with `ick_` keep working.

## Setup

```sh
cd python-chatbot
python3 -m venv .venv
. .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install --require-hashes -r requirements.txt
cp .env.example .env            # then put your key after IDEMCORE_API_KEY=
```

`.env` is listed in `.gitignore`. Never commit it.

## Run

```sh
python chatbot.py "Name the three primary colours."   # one question
python chatbot.py                                     # interactive; empty line or Ctrl-D to quit
python chatbot.py --save receipts "Hello"             # also save a receipt bundle per answer
```

A saved bundle can be checked offline by anyone with the [Node receipt checker](../node-receipt-checker).

## Expected output

```text
Red, yellow and blue.

receipt   rcpt_...
model     <model id>
issued    <date>
log chain <64 hex digits>
L1        PASS
L2        PASS
disclosure PASS
receipt   PASS
```

## Tests and lint

The tests run the real SDK against a local mock of the API with a synthetic receipt signed by a public test key. No key and no network are needed.

```sh
pip install --require-hashes -r requirements-dev.txt
ruff check . && ruff format --check .
python -m unittest discover -s tests -v
```

Dependencies are pinned with hashes in `requirements.txt` and `requirements-dev.txt` (generated from the `.in` files with `uv pip compile --generate-hashes`).

## Troubleshooting

- `IDEMCORE_API_KEY is not set`: copy `.env.example` to `.env` and fill in the key, or `export IDEMCORE_API_KEY=...`.
- `error: ... 401`: the key is wrong or revoked. Create a new one in the console.
- `error: ... 429`: rate or quota limit. Wait and try again.
- `L1 FAIL` with `unknown key_id`: the receipt was signed with a key that is not in the bundled set. Upgrade `idemcore`, or pass the live key set from `client.keys()`.
- `disclosure FAIL`: the answer text does not match what the receipt commits to.

## Tiếng Việt

Chatbot chạy trong terminal, gọi [Idemcore API](https://idemcore.net/docs). Mỗi câu trả lời được in kèm biên nhận (receipt) có chữ ký, và biên nhận được kiểm tra ngay trên máy bạn bằng SDK Python [`idemcore`](https://pypi.org/project/idemcore/) 0.5.0: chữ ký (L1), chuỗi log token (L2) và việc biên nhận cam kết đúng câu hỏi và câu trả lời này (disclosure).

### Yêu cầu

- Python 3.9 trở lên
- Khóa API Idemcore lấy trong console: <https://console.idemcore.net/#/login>. Khóa API mới bắt đầu bằng `idc_live_`. Khóa cũ bắt đầu bằng `ick_` vẫn dùng được.

### Cài đặt

```sh
cd python-chatbot
python3 -m venv .venv
. .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install --require-hashes -r requirements.txt
cp .env.example .env            # rồi điền khóa sau IDEMCORE_API_KEY=
```

`.env` đã có trong `.gitignore`. Không bao giờ commit file này.

### Chạy

```sh
python chatbot.py "Name the three primary colours."   # hỏi một câu
python chatbot.py                                     # hội thoại; dòng trống hoặc Ctrl-D để thoát
python chatbot.py --save receipts "Hello"             # lưu thêm gói biên nhận cho mỗi câu trả lời
```

Gói biên nhận đã lưu có thể được bất kỳ ai kiểm tra offline bằng [Node receipt checker](../node-receipt-checker).

### Kết quả mong đợi

Như phần Expected output ở trên: câu trả lời, mã biên nhận `rcpt_...`, ngày, log chain (64 chữ số hex), rồi `PASS` cho L1, L2, disclosure và cho cả biên nhận.

### Test và lint

Test chạy SDK thật với một API giả lập trên máy, dùng biên nhận tổng hợp ký bằng khóa test công khai. Không cần khóa API, không cần mạng.

```sh
pip install --require-hashes -r requirements-dev.txt
ruff check . && ruff format --check .
python -m unittest discover -s tests -v
```

### Xử lý sự cố

- `IDEMCORE_API_KEY is not set`: chép `.env.example` thành `.env` và điền khóa, hoặc `export IDEMCORE_API_KEY=...`.
- `error: ... 401`: khóa sai hoặc đã bị thu hồi. Tạo khóa mới trong console.
- `error: ... 429`: vượt giới hạn tần suất hoặc hạn mức. Đợi rồi thử lại.
- `L1 FAIL` với `unknown key_id`: biên nhận được ký bằng khóa không có trong bộ khóa đi kèm. Nâng cấp `idemcore`, hoặc truyền bộ khóa hiện hành từ `client.keys()`.
- `disclosure FAIL`: nội dung câu trả lời không khớp với cam kết trong biên nhận.

## License

Apache-2.0. See [LICENSE](LICENSE).
