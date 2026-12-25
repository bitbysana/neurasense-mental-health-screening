from .base import PlatformTestCase
from apps.patient.models import PatientProfile

HISTORY = {
    "marital_status": "Single",
    "living_with": ["Parents"],
    "family_members": [{"relative_name": "Father", "conditions": ["OCD"], "severity": "Mild"}],
}


class FamilyHistoryTests(PlatformTestCase):
    def test_partial_update_keeps_family_members(self):
        patient = self.create_patient("amina")
        self.login(patient)
        url = "/api/patient/family-history/"

        self.assertEqual(self.client.put(url, HISTORY, format="json").status_code, 200)
        self.assertEqual(
            self.client.put(url, {"religion": "Islam"}, format="json").status_code, 200
        )

        data = self.client.get(url).data
        self.assertEqual(data["living_with"], ["Parents"])
        self.assertEqual(data["family_members"][0]["conditions"], ["OCD"])

    def test_history_without_profile_is_validated(self):
        patient = self.create_patient("amina")
        user = patient.user
        patient.delete()
        user.refresh_from_db()
        self.client.force_authenticate(user)

        response = self.client.post("/api/patient/family-history/", HISTORY, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertFalse(PatientProfile.objects.exists())

    def test_missing_profile_is_a_clear_error(self):
        patient = self.create_patient("amina")
        user = patient.user
        patient.delete()
        user.refresh_from_db()
        self.client.force_authenticate(user)

        response = self.client.get("/api/patient/dashboard/")
        self.assertEqual(response.status_code, 403)
        self.assertIn("profile", response.data["data"]["detail"])
