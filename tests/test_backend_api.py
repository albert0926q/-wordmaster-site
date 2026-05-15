from __future__ import annotations

import json
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

import server


class BackendApiTest(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.original_db_path = server.DB_PATH
        server.DB_PATH = Path(self.tmp.name) / "wordmaster-test.sqlite3"
        server.ensure_database()
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.WordMasterHandler)
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()
        self.base_url = f"http://127.0.0.1:{self.httpd.server_port}"

    def tearDown(self) -> None:
        self.httpd.shutdown()
        self.httpd.server_close()
        self.thread.join(timeout=2)
        server.DB_PATH = self.original_db_path
        self.tmp.cleanup()

    def request(self, method: str, path: str, payload: dict | None = None, token: str | None = None):
        data = None if payload is None else json.dumps(payload).encode("utf-8")
        headers = {"Content-Type": "application/json"}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        req = urllib.request.Request(self.base_url + path, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=5) as res:
                content_type = res.headers.get("Content-Type", "")
                body = res.read()
                if "application/json" in content_type:
                    return res.status, json.loads(body.decode("utf-8"))
                return res.status, body
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8")
            return exc.code, json.loads(body)

    def login(self) -> str:
        status, payload = self.request("POST", "/api/auth/login", {"username": "student-a", "password": "secret"})
        self.assertEqual(status, 200)
        self.assertEqual(payload["code"], 0)
        self.assertIn("token", payload["data"])
        return payload["data"]["token"]

    def test_login_returns_bootstrap_state(self) -> None:
        token = self.login()
        status, payload = self.request("GET", "/api/bootstrap", token=token)
        self.assertEqual(status, 200)
        data = payload["data"]
        self.assertGreaterEqual(len(data["words"]), 12)
        self.assertEqual(data["settings"]["englishReadCount"], 2)
        self.assertIn("report", data)

    def test_dictation_submit_updates_word_status(self) -> None:
        token = self.login()
        status, payload = self.request(
            "POST",
            "/api/dictation/submit",
            {"word_id": "u1-w1", "answer": "apple", "mode": "typing", "typingCpm": 120},
            token=token,
        )
        self.assertEqual(status, 200)
        data = payload["data"]
        self.assertTrue(data["correct"])
        self.assertEqual(data["word"]["word"], "apple")
        self.assertGreaterEqual(data["word"]["learnProgress"], 2)

        status, report = self.request("GET", "/api/report/overview", token=token)
        self.assertEqual(status, 200)
        self.assertEqual(report["data"]["latestActivity"][0]["type"], "DICTATION")

    def test_reading_record_marks_word_as_passed(self) -> None:
        token = self.login()
        status, payload = self.request(
            "POST",
            "/api/reading/record",
            {"wordId": "u1-w2", "confidence": 0.92, "transcript": "bridge", "passed": True},
            token=token,
        )
        self.assertEqual(status, 200)
        word = payload["data"]["word"]
        self.assertEqual(word["word"], "bridge")
        self.assertTrue(word["readPassed"])
        self.assertEqual(word["readCount"], 1)

    def test_settings_can_be_updated(self) -> None:
        token = self.login()
        status, payload = self.request("PATCH", "/api/settings", {"sound": False, "dictationWordCount": 10}, token=token)
        self.assertEqual(status, 200)
        self.assertFalse(payload["data"]["sound"])
        self.assertEqual(payload["data"]["dictationWordCount"], 10)


if __name__ == "__main__":
    unittest.main()
