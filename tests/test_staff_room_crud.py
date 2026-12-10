
import os
import unittest
from unittest.mock import Mock, patch

os.environ.setdefault(
    "DATABASE_URL",
    "postgresql://test:test@localhost/test"
)
os.environ.setdefault("JWT_SECRET", "test-secret")

from fastapi import HTTPException
import psycopg2

from BACKEND import main


class StaffRoomCrudTests(unittest.TestCase):

    def setUp(self):
        self.cursor = Mock()
        self.connection = Mock()
        self.connection.cursor.return_value = self.cursor

        self.get_db_patcher = patch.object(
            main,
            "get_db",
            return_value=self.connection
        )
        self.get_db_patcher.start()
        self.addCleanup(self.get_db_patcher.stop)

        self.staff = {"role": "staff"}

    def test_staff_can_list_rooms(self):
        rooms = [
            {
                "room_id": 1,
                "room_number": "101",
                "room_type_id": 1
            }
        ]
        self.cursor.fetchall.return_value = rooms

        result = main.list_staff_rooms(self.staff)

        self.assertEqual(result, rooms)
        self.assertIn(
            "JOIN room_types",
            self.cursor.execute.call_args.args[0]
        )
        self.connection.commit.assert_not_called()
        self.cursor.close.assert_called_once()
        self.connection.close.assert_called_once()

    def test_create_room_saves_normalized_data(self):
        created = {
            "room_id": 9,
            "room_number": "401",
            "room_type_id": 2,
            "room_notes": "Quiet"
        }

        self.cursor.fetchone.side_effect = [
            {"exists": 1},
            created
        ]

        result = main.create_staff_room(
            main.RoomCreate(
                room_number=" 401 ",
                room_type_id=2,
                room_notes=" Quiet "
            ),
            self.staff,
        )

        self.assertEqual(result, created)

        insert = self.cursor.execute.call_args_list[1]

        self.assertEqual(
            insert.args[1],
            ("401", 2, "Quiet")
        )

        self.connection.commit.assert_called_once()

    def test_create_room_rejects_unknown_room_type(self):
        self.cursor.fetchone.return_value = None

        with self.assertRaises(HTTPException) as raised:
            main.create_staff_room(
                main.RoomCreate(
                    room_number="401",
                    room_type_id=99
                ),
                self.staff
            )

        self.assertEqual(raised.exception.status_code, 400)
        self.connection.commit.assert_not_called()

    def test_create_room_rejects_duplicate_room_number(self):
        self.cursor.fetchone.return_value = {"exists": 1}

        self.cursor.execute.side_effect = [
            None,
            psycopg2.IntegrityError()
        ]

        with self.assertRaises(HTTPException) as raised:
            main.create_staff_room(
                main.RoomCreate(
                    room_number="401",
                    room_type_id=2
                ),
                self.staff
            )

        self.assertEqual(raised.exception.status_code, 409)
        self.connection.rollback.assert_called_once()
        self.connection.commit.assert_not_called()

    def test_update_room_changes_only_provided_fields(self):
        updated = {
            "room_id": 9,
            "room_number": "402",
            "room_type_id": 2,
            "room_notes": "Quiet"
        }

        self.cursor.fetchone.return_value = updated

        result = main.update_staff_room(
            9,
            main.RoomUpdate(room_number=" 402 "),
            self.staff,
        )

        self.assertEqual(result, updated)

        update = self.cursor.execute.call_args

        self.assertEqual(update.args[1], ["402", 9])
        self.assertIn(
            "UPDATE rooms SET room_number = %s",
            update.args[0]
        )

        self.connection.commit.assert_called_once()

    def test_update_room_rejects_empty_patch(self):
        with self.assertRaises(HTTPException) as raised:
            main.update_staff_room(
                9,
                main.RoomUpdate(),
                self.staff
            )

        self.assertEqual(raised.exception.status_code, 400)
        main.get_db.assert_not_called()

    def test_delete_room_removes_unreferenced_room(self):
        self.cursor.fetchone.return_value = {"room_id": 9}

        result = main.delete_staff_room(9, self.staff)

        self.assertEqual(
            result,
            {"deleted": True, "room_id": 9}
        )

        self.assertEqual(
            self.cursor.execute.call_args.args[1],
            (9,)
        )

        self.connection.commit.assert_called_once()

    def test_delete_room_with_booking_history_returns_conflict(self):
        self.cursor.execute.side_effect = psycopg2.IntegrityError()

        with self.assertRaises(HTTPException) as raised:
            main.delete_staff_room(9, self.staff)

        self.assertEqual(raised.exception.status_code, 409)
        self.connection.rollback.assert_called_once()
        self.connection.commit.assert_not_called()

    def test_guest_role_is_rejected_by_staff_guard(self):
        with self.assertRaises(HTTPException) as raised:
            main.require_staff({"role": "guest"})

        self.assertEqual(raised.exception.status_code, 403)


if __name__ == "__main__":
    unittest.main()
