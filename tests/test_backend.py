import tempfile
import unittest
from pathlib import Path

import server


class BackendPersistenceTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.original_db_path = server.DB_PATH
        server.DB_PATH = Path(self.tmp.name) / "wordmaster-test.sqlite3"
        server.ensure_database()

    def tearDown(self):
        server.DB_PATH = self.original_db_path
        self.tmp.cleanup()

    def test_database_seeds_demo_user_and_words(self):
        with server.get_conn() as conn:
            user = server.get_or_create_user(conn, "Demo学生", "")
            words = server.get_user_words(conn, user["id"])
            self.assertEqual(len(words), 12)
            self.assertEqual(server.counts(conn, user["id"])["YELLOW"], 5)

    def test_dictation_correct_answer_updates_status(self):
        with server.get_conn() as conn:
            user = server.get_or_create_user(conn, "Demo学生", "")
            result = server.apply_answer_result(conn, user["id"], "u1-w2", "bridge")
            self.assertTrue(result["correct"])
            self.assertEqual(result["word"]["correctCount"], 1)
            self.assertEqual(result["word"]["wrongCount"], 2)
            self.assertEqual(result["word"]["learnProgress"], 1)

    def test_severe_wrong_answer_demotes_word_to_yellow(self):
        with server.get_conn() as conn:
            user = server.get_or_create_user(conn, "Demo学生", "")
            result = server.apply_answer_result(conn, user["id"], "u2-w3", "zzz")
            self.assertFalse(result["correct"])
            self.assertEqual(result["word"]["card"], "YELLOW")
            self.assertEqual(result["word"]["learnProgress"], 0)

    def test_unit_test_submission_records_score(self):
        with server.get_conn() as conn:
            user = server.get_or_create_user(conn, "Demo学生", "")
            record = server.submit_unit_test(
                conn,
                user["id"],
                {
                    "unit": "Unit 1",
                    "results": [
                        {"wordId": "u1-w1", "answer": "apple"},
                        {"wordId": "u1-w2", "answer": "wrong"},
                    ],
                },
            )
            self.assertEqual(record["total"], 2)
            self.assertEqual(record["correct"], 1)
            self.assertEqual(record["score"], 50)
            self.assertEqual(len(server.test_history(conn, user["id"])), 1)


if __name__ == "__main__":
    unittest.main()
