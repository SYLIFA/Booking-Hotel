import os
import unittest
from datetime import date
from unittest.mock import Mock, patch

os.environ.setdefault("DATABASE_URL", "postgresql://test:test@localhost/test")
os.environ.setdefault("JWT_SECRET", "test-secret")

from fastapi import HTTPException

from BACKEND import main


class PaymentAttemptTests(unittest.TestCase):
    def setUp(self):
        self.cursor = Mock()
        self.connection = Mock()
        self.connection.cursor.return_value = self.cursor

        self.get_db_patcher = patch.object(
            main, "get_db", return_value=self.connection
        )
        self.get_db_patcher.start()
        self.addCleanup(self.get_db_patcher.stop)
        self.room = {
            "room_id": 7,
            "room_number": "101",
            "price_per_night": 90.0,
        }
        self.booking = {
            "booking_id": 42,
            "user_id": 3,
            "room_id": 7,
            "city": "Almaty",
            "check_in_date": date(2026, 12, 10),
            "check_out_date": date(2026, 12, 12),
            "total_price": 180.0,
            "status": "CONFIRMED",
            "created_at": None,
        }

    def tearDown(self):
        main.get_db = self.original_get_db

    def create_request(self, payment_token="test-approved"):
        return main.BookingCreate(
            city="Almaty",
            room_type_id=1,
            check_in_date=date(2026, 12, 10),
            check_out_date=date(2026, 12, 12),
            payment_token=payment_token,
            idempotency_key="test-idempotency-key",
        )

    def test_successful_booking_records_payment_without_token(self):
        self.cursor.fetchone.side_effect = [None, self.room, self.booking.copy()]

        result = main.create_booking(self.create_request(), {"sub": "3", "role": "guest"})

        payment_insert = next(
            call for call in self.cursor.execute.call_args_list
            if "INSERT INTO payment_attempts" in call.args[0]
        )
        self.assertEqual(payment_insert.args[1], (42, "SUCCEEDED", 180.0))
        self.assertNotIn("test-approved", str(payment_insert.args[1]))
        self.assertEqual(result["room_number"], "101")
        self.connection.commit.assert_called_once()

    def test_pending_booking_records_pending_status(self):
        pending_booking = self.booking.copy()
        pending_booking["status"] = "PENDING"
        self.cursor.fetchone.side_effect = [None, self.room, pending_booking]

        main.create_booking(self.create_request("test-9995"), {"sub": "3", "role": "guest"})

        payment_insert = next(
            call for call in self.cursor.execute.call_args_list
            if "INSERT INTO payment_attempts" in call.args[0]
        )
        self.assertEqual(payment_insert.args[1], (42, "PENDING", 180.0))

    def test_declined_payment_does_not_create_booking_or_payment_row(self):
        self.cursor.fetchone.side_effect = [None, self.room]

        with self.assertRaises(HTTPException) as raised:
            main.create_booking(self.create_request("test-0002"), {"sub": "3", "role": "guest"})

        self.assertEqual(raised.exception.status_code, 402)
        executed_sql = " ".join(call.args[0] for call in self.cursor.execute.call_args_list)
        self.assertNotIn("INSERT INTO bookings", executed_sql)
        self.assertNotIn("INSERT INTO payment_attempts", executed_sql)
        self.connection.commit.assert_not_called()

    def test_idempotent_request_does_not_add_another_payment_attempt(self):
        self.cursor.fetchone.return_value = self.booking.copy()

        result = main.create_booking(self.create_request(), {"sub": "3", "role": "guest"})

        self.assertIn("Повторный запрос распознан", result["message"])
        self.assertEqual(self.cursor.execute.call_count, 1)
        self.connection.commit.assert_not_called()

    def test_idempotency_key_does_not_expose_another_users_booking(self):
        self.cursor.fetchone.return_value = self.booking.copy()

        with self.assertRaises(HTTPException) as raised:
            main.create_booking(self.create_request(), {"sub": "99", "role": "guest"})

        self.assertEqual(raised.exception.status_code, 409)
        self.assertEqual(raised.exception.detail, "Ключ запроса уже использован.")
        self.assertEqual(self.cursor.execute.call_count, 1)
        self.connection.commit.assert_not_called()


if __name__ == "__main__":
    unittest.main()
