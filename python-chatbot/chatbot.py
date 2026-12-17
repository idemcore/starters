"""Idemcore chatbot starter: ask a question, get an answer and its signed receipt,
and check the receipt on this machine."""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path
from typing import Any

from idemcore import Idemcore, IdemcoreError


def load_env(path: str = ".env") -> None:
    """Load KEY=VALUE lines from a .env file into os.environ (existing values win)."""
    p = Path(path)
    if not p.is_file():
        return
    for line in p.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def ask(client: Idemcore, question: str, model: str, keys: Any = None) -> dict:
    """Send one question and verify the receipt of the answer locally."""
    result = client.chat(question, model=model, max_tokens=256)
    check = client.verify_local(result, keys=keys)
    return {
        "answer": result.text,
        "receipt_id": result.receipt_id,
        "receipt": result.receipt,
        "verified": check.ok,
        "levels": {name: level.ok for name, level in check.levels.items()},
        "errors": [e for level in check.levels.values() for e in level.errors],
        # Everything a third party needs to re-check this answer offline.
        "bundle": {
            "receipt": result.receipt,
            "messages": result.messages,
            "salt_b64u": result.salt,
            "output_token_ids": result.output_token_ids,
            "output_text": result.text,
        },
    }


def show(reply: dict) -> str:
    receipt = reply["receipt"]
    lines = [
        reply["answer"],
        "",
        f"receipt   {reply['receipt_id']}",
        f"model     {receipt.get('model_id', '')}",
        f"issued    {receipt.get('issued_at', '')}",
        f"log chain {receipt.get('log_chain', '')}",
    ]
    for name, ok in reply["levels"].items():
        lines.append(f"{name:<10}{'PASS' if ok else 'FAIL'}")
    lines.append(f"receipt   {'PASS' if reply['verified'] else 'FAIL'}")
    lines.extend(f"  error: {e}" for e in reply["errors"])
    return "\n".join(lines)


def main(argv: list | None = None) -> int:
    parser = argparse.ArgumentParser(description="Chat with Idemcore and check each receipt.")
    parser.add_argument("question", nargs="?", help="ask one question and exit")
    parser.add_argument("--model", help="model id (default: first model from /v1/models)")
    parser.add_argument("--save", metavar="DIR", help="save a receipt bundle per answer in DIR")
    args = parser.parse_args(argv)

    load_env()
    if not os.environ.get("IDEMCORE_API_KEY"):
        print("IDEMCORE_API_KEY is not set. Copy .env.example to .env and add your key.", file=sys.stderr)
        return 2

    client = Idemcore()
    try:
        model = args.model or client.models()[0]["id"]
        questions = [args.question] if args.question else iter(lambda: input("you> ").strip(), "")
        for question in questions:
            reply = ask(client, question, model)
            print(show(reply))
            if args.save:
                out = Path(args.save)
                out.mkdir(parents=True, exist_ok=True)
                path = out / f"{reply['receipt_id']}.json"
                path.write_text(json.dumps(reply["bundle"], indent=2), encoding="utf-8")
                print(f"saved     {path}")
            print()
    except (EOFError, KeyboardInterrupt):
        print()
    except IdemcoreError as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
