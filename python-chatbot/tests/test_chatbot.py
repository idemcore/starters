"""Tests against a local mock of the Idemcore API (no network, no API key).

The mock serves a synthetic receipt signed with a public test key
(tests/fixtures/chat_vector.json, from the idemcore-js test vectors)."""

import json
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

from idemcore import Idemcore

import chatbot

VECTOR = json.loads((Path(__file__).parent / "fixtures" / "chat_vector.json").read_text(encoding="utf-8"))
RECEIPT = VECTOR["receipt"]


class MockAPI(BaseHTTPRequestHandler):
    answer = VECTOR["output_text"]

    def _send(self, body: dict) -> None:
        data = json.dumps(body).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Idemcore-Receipt-Id", RECEIPT["receipt_id"])
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):  # noqa: N802
        if self.path == "/v1/models":
            self._send({"object": "list", "data": [{"id": RECEIPT["model_id"]}]})
        elif self.path == f"/v1/receipts/{RECEIPT['receipt_id']}/log":
            self._send(
                {
                    "receipt_id": RECEIPT["receipt_id"],
                    "receipt": RECEIPT,
                    "log_format": "idemcore-log/v2",
                    "log_text": VECTOR["log_text"],
                }
            )
        else:
            self.send_error(404)

    def do_POST(self):  # noqa: N802
        self.rfile.read(int(self.headers.get("Content-Length", 0)))
        self._send(
            {
                "id": "chatcmpl-test",
                "model": RECEIPT["model_id"],
                "choices": [
                    {
                        "index": 0,
                        "message": {"role": "assistant", "content": self.answer},
                        "finish_reason": "stop",
                    }
                ],
                "idemcore_receipt": RECEIPT,
                "idemcore_salt": VECTOR["salt_b64u"],
                "idemcore": {"disclosure": {"output_token_ids": VECTOR["output_token_ids"]}},
            }
        )

    def log_message(self, *args):
        pass


class ChatbotTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = HTTPServer(("127.0.0.1", 0), MockAPI)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.client = Idemcore(
            api_key="ick_" + "A" * 43, base_url=f"http://127.0.0.1:{cls.server.server_port}"
        )

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def tearDown(self):
        MockAPI.answer = VECTOR["output_text"]

    def test_answer_with_verified_receipt(self):
        reply = chatbot.ask(
            self.client, VECTOR["messages"][0]["content"], RECEIPT["model_id"], keys=VECTOR["public_jwk"]
        )
        self.assertEqual(reply["answer"], "Red, yellow and blue.")
        self.assertEqual(reply["receipt_id"], RECEIPT["receipt_id"])
        self.assertTrue(reply["verified"], reply["errors"])
        self.assertEqual(reply["levels"], {"L1": True, "L2": True, "disclosure": True})
        text = chatbot.show(reply)
        self.assertIn("receipt   PASS", text)
        self.assertIn(RECEIPT["log_chain"], text)

    def test_changed_answer_fails(self):
        MockAPI.answer = "Red, green and blue."
        reply = chatbot.ask(
            self.client, VECTOR["messages"][0]["content"], RECEIPT["model_id"], keys=VECTOR["public_jwk"]
        )
        self.assertFalse(reply["verified"])
        self.assertFalse(reply["levels"]["disclosure"])
        self.assertIn("receipt   FAIL", chatbot.show(reply))

    def test_unknown_signing_key_fails(self):
        # The default trusted key set is the production key; a test-key receipt must not pass.
        reply = chatbot.ask(self.client, VECTOR["messages"][0]["content"], RECEIPT["model_id"])
        self.assertFalse(reply["levels"]["L1"])

    def test_missing_key_exits_with_hint(self):
        import os
        from unittest import mock

        with mock.patch.dict(os.environ, {}, clear=True), mock.patch.object(chatbot, "load_env"):
            self.assertEqual(chatbot.main(["hi"]), 2)


if __name__ == "__main__":
    unittest.main()
