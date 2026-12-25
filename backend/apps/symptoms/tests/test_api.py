from unittest.mock import patch
from tempfile import TemporaryDirectory
from django.test import override_settings

from apps.symptoms.services import triage
from apps.patient.models import Assessment, Chat
from apps.patient.tests.base import PlatformTestCase

DISTRESS = "I cannot sleep and I worry about everything all the time"


def prediction(label, confidence):
    return triage.Prediction(label, confidence, confidence < triage.CONFIDENCE_THRESHOLD)


class ChatbotTests(PlatformTestCase):
    def setUp(self):
        super().setUp()
        self.patient = self.create_patient("amina")
        self.doctor = self.create_doctor("chen")
        self.login(self.patient)

    def send(self, message):
        return self.client.post("/api/chatbot/", {"message": message}, format="json")

    def test_prediction_shape(self):
        with patch("apps.symptoms.api.views.predict_scale", return_value=prediction("ISI", 0.8123)):
            response = self.send(DISTRESS)
        self.assertEqual(response.data, {"label": "ISI", "confidence": "81.23%", "test_key": "ISI"})
        self.assertFalse(Assessment.objects.exists())

    def test_uncertain_prediction_shape(self):
        with patch("apps.symptoms.api.views.predict_scale", return_value=prediction("ISI", 0.34)):
            response = self.send(DISTRESS)
        self.assertEqual(response.data["label"], "Not matched")
        self.assertEqual(response.data["confidence"], "34.00%")
        self.assertIsNone(response.data["test_key"])
        self.assertIn("doctor_reply", response.data)

    def test_missing_weights_return_503_but_crisis_still_works(self):
        with TemporaryDirectory() as folder, override_settings(TRIAGE_MODEL_DIR=folder):
            with patch.object(triage, "_model", None):
                response = self.send(DISTRESS)
                self.assertEqual(response.status_code, 503)
                self.assertEqual(response.data["status"], "error")
                self.assertIn("not available", response.data["message"])

                crisis = self.send("I want to die")
                neutral = self.send("I am fine")

        self.assertEqual(crisis.status_code, 200)
        self.assertEqual(crisis.data["label"], "CRISIS")
        self.assertEqual(neutral.data["label"], "NEUTRAL")
        self.assertEqual(set(crisis.data), {"label", "confidence", "test_key", "doctor_reply"})
        self.assertEqual(
            list(Assessment.objects.order_by("id").values_list("test", "result_level")),
            [
                ("CRISIS", "Critical Distress"),
                ("NEUTRAL", "Normal Routine / No Distress Detected"),
            ],
        )
        self.assertEqual(Chat.objects.count(), 1)

    def test_empty_message(self):
        self.assertEqual(self.send("  ").status_code, 400)

    def test_questionnaire_and_submission(self):
        response = self.client.get("/api/test/PHQ-9/")
        self.assertEqual(
            set(response.data),
            {
                "title",
                "patient_name",
                "discription",
                "instructions",
                "questions",
                "options",
                "references",
                "explaination",
            },
        )

        payload = {f"q{index}": 1 for index in range(9)}
        response = self.client.post("/api/test/PHQ-9/submit/", payload, format="json")
        self.assertEqual(response.data["score"], 9)
        self.assertTrue(response.data["severity"].startswith("Mild"))
        self.assertEqual(
            set(response.data),
            {
                "test_name",
                "test_title",
                "patient_id",
                "patient_name",
                "patient_profile",
                "score",
                "severity",
                "questions",
            },
        )
        self.assertEqual(self.client.get("/api/test/NOPE/").status_code, 404)
