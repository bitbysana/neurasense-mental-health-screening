import tempfile
from PIL import Image
from io import BytesIO
from datetime import date
from django.test import override_settings
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile

from apps.patient.models import Chat, Assessment, PatientProfile, PsychiatristProfile

User = get_user_model()


def image_file(name="proof.png"):
    buffer = BytesIO()
    Image.new("RGB", (4, 4), "white").save(buffer, "PNG")
    return SimpleUploadedFile(name, buffer.getvalue(), content_type="image/png")


class PlatformTestCase(APITestCase):
    def setUp(self):
        media = tempfile.TemporaryDirectory()
        self.addCleanup(media.cleanup)
        settings = override_settings(MEDIA_ROOT=media.name)
        settings.enable()
        self.addCleanup(settings.disable)

    def create_patient(self, name):
        user = User.objects.create_user(f"{name}@example.com", "Pass12345", is_patient=True)
        return PatientProfile.objects.create(
            user=user,
            first_name=name.title(),
            last_name="Patient",
            gender="F",
            date_of_birth=date(2000, 1, 1),
            phone="0000-000-0000",
        )

    def create_doctor(self, name, is_verified=True):
        user = User.objects.create_user(f"{name}@example.com", "Pass12345", is_psychiatrist=True)
        return PsychiatristProfile.objects.create(
            user=user,
            first_name=name.title(),
            last_name="Doctor",
            gender="M",
            phone="0000-000-0000",
            specialization="psychiatrist",
            qualification="MBBS",
            license_number=f"LIC-{name}",
            consultation_fee=1000,
            is_verified=is_verified,
        )

    def create_assessment(self, patient, doctor):
        Chat.objects.get_or_create(patient=patient, doctor=doctor)
        return Assessment.objects.create(
            patient=patient,
            doctor=doctor,
            test="PHQ-9",
            test_score=12,
            result_level="Moderate depression",
            ai_summary="PHQ-9 score 12",
            full_answers=[
                {"question": "Feeling down", "options": ["No", "Yes"], "selected": "Yes"}
            ],
        )

    def login(self, profile):
        self.client.force_authenticate(profile.user)
