from datetime import timedelta
from django.utils import timezone
from urllib.parse import urlsplit
from django.test import override_settings

from .base import PlatformTestCase, image_file
from apps.patient.utils import get_assigned_doctor
from apps.patient.models import Chat, LiveSession, Message


class PrivacyTests(PlatformTestCase):
    def setUp(self):
        super().setUp()
        self.patient = self.create_patient("amina")
        self.stranger = self.create_patient("bilal")
        self.doctor = self.create_doctor("chen")
        self.other_doctor = self.create_doctor("dana")
        self.assessment = self.create_assessment(self.patient, self.doctor)
        self.chat = Chat.objects.get(patient=self.patient)
        self.session = LiveSession.objects.create(
            patient=self.patient,
            doctor=self.doctor,
            patient_requested_time=timezone.now() + timedelta(days=1),
            status="awaiting_payment",
        )
        self.doctor_urls = (
            f"/api/doctor/patient/{self.patient.id}/",
            f"/api/doctor/assessment/{self.assessment.id}/",
            f"/api/doctor/live-session/{self.session.id}/",
        )

    def assert_denied(self, response):
        self.assertIn(response.status_code, (403, 404))

    def test_anonymous_users_are_rejected(self):
        for url in (
            *self.doctor_urls,
            f"/api/assessments/{self.assessment.id}/",
            f"/api/chat/{self.chat.id}/",
            "/api/doctor/linked-patients/",
            "/api/patient/dashboard/",
        ):
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 401)

    def test_patients_cannot_read_other_patients(self):
        self.login(self.stranger)
        for url in (
            *self.doctor_urls,
            f"/api/assessments/{self.assessment.id}/",
            f"/api/chat/{self.chat.id}/",
            f"/api/patient/live-session/{self.assessment.id}/",
            "/api/doctor/linked-patients/",
        ):
            with self.subTest(url=url):
                self.assert_denied(self.client.get(url))

        self.assert_denied(
            self.client.post(f"/api/chat/{self.chat.id}/send/", {"content": "hello"})
        )
        self.assert_denied(
            self.client.post(
                f"/api/patient/live-session/payment/{self.session.id}/",
                {"payment_proof": image_file()},
                format="multipart",
            )
        )
        self.assertFalse(Message.objects.exists())

    def test_patients_cannot_use_doctor_endpoints_on_themselves(self):
        self.login(self.patient)
        for url in self.doctor_urls:
            self.assert_denied(self.client.get(url))
            self.assert_denied(self.client.post(url, {"action": "accept"}))
        self.assert_denied(self.client.post("/api/doctor/profile/", {"first_name": "Fake"}))

    def test_doctors_only_reach_linked_patients(self):
        self.login(self.other_doctor)
        for url in (*self.doctor_urls, f"/api/chat/{self.chat.id}/"):
            with self.subTest(url=url):
                self.assert_denied(self.client.get(url))
        self.assertEqual(self.client.get("/api/doctor/linked-patients/").data, [])

        self.login(self.doctor)
        for url in (*self.doctor_urls, f"/api/chat/{self.chat.id}/"):
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 200)

    def test_doctor_sees_only_own_assessments_of_a_shared_patient(self):
        self.create_assessment(self.patient, self.other_doctor)
        self.login(self.doctor)
        response = self.client.get(f"/api/doctor/patient/{self.patient.id}/")
        self.assertEqual(
            [item["id"] for item in response.data["assessments"]], [self.assessment.id]
        )

    def test_doctor_cannot_verify_themselves(self):
        doctor = self.create_doctor("eva", is_verified=False)
        self.login(doctor)
        response = self.client.put("/api/doctor/profile/", {"is_verified": True, "city": "Multan"})
        self.assertEqual(response.status_code, 200)
        doctor.refresh_from_db()
        self.assertEqual(doctor.city, "Multan")
        self.assertFalse(doctor.is_verified)

    def test_unverified_doctors_are_never_assigned(self):
        for doctor in (self.doctor, self.other_doctor):
            doctor.is_verified = False
            doctor.save()
        self.assertIsNone(get_assigned_doctor())

    def test_patient_cannot_set_payment_fields(self):
        self.login(self.patient)
        response = self.client.post(
            f"/api/patient/live-session/{self.assessment.id}/",
            {
                "patient_requested_time": "2030-01-01T10:00:00Z",
                "payment_completed": True,
                "consultation_fee": "0",
                "meeting_link": "https://example.com/meet",
            },
        )
        self.assertEqual(response.status_code, 201)
        self.assertFalse(response.data["payment_completed"])
        self.assertIsNone(response.data["consultation_fee"])
        self.assertIsNone(response.data["meeting_link"])

    def test_private_files_need_a_valid_signed_link(self):
        self.login(self.doctor)
        response = self.client.post(
            f"/api/doctor/assessment/{self.assessment.id}/",
            {"final_summary": "Summary", "final_recommendations": "Rest"},
        )
        url = response.data["report"]["report_pdf"]
        self.client.force_authenticate(None)

        signed = self.client.get(url)
        self.assertEqual(signed.status_code, 200)
        self.assertTrue(b"".join(signed.streaming_content).startswith(b"%PDF"))

        path = urlsplit(url).path
        self.assertEqual(self.client.get(path).status_code, 403)
        self.assertEqual(self.client.get(f"{url}x").status_code, 403)
        self.assertEqual(
            self.client.get(f"/media/doctors/x.png?{urlsplit(url).query}").status_code, 403
        )
        with override_settings(MEDIA_URL_MAX_AGE=-1):
            self.assertEqual(self.client.get(url).status_code, 403)

    def test_deleted_accounts_lose_access(self):
        token = self.client.post(
            "/api/auth/login/", {"email": "amina@example.com", "password": "Pass12345"}
        ).data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 200)

        self.patient.user.deleted_at = timezone.now()
        self.patient.user.save()
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)
