from django.db import models
from django.conf import settings

from constants import gender_choices, specialization_choices


class PsychiatristProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="psychiatrist_profile"
    )

    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30)
    gender = models.CharField(max_length=1, choices=gender_choices)
    date_of_birth = models.DateField(blank=True, null=True)
    bio = models.TextField(blank=True, null=True, help_text="Short professional introduction")

    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True, null=True)
    clinic_address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    country = models.CharField(max_length=100, default="Pakistan")
    profile_picture = models.ImageField(upload_to="doctors/profile_pics/", blank=True, null=True)

    specialization = models.CharField(max_length=20, choices=specialization_choices)
    qualification = models.CharField(
        max_length=255, help_text="e.g. MBBS, FCPS (Psychiatry), PhD Psychology"
    )
    years_of_experience = models.PositiveIntegerField(default=0)
    license_number = models.CharField(
        max_length=100, unique=True, help_text="PMDC / PMC / Psychology Council License"
    )
    consultation_fee = models.DecimalField(
        max_digits=8, decimal_places=2, help_text="Fee per session"
    )
    available_online = models.BooleanField(default=True)
    available_in_person = models.BooleanField(default=True)

    cnic_number = models.CharField(
        max_length=15, blank=True, null=True, help_text="National ID (CNIC)"
    )
    cnic_front_image = models.ImageField(
        upload_to="doctors/legal_docs/cnic/", blank=True, null=True
    )
    cnic_back_image = models.ImageField(upload_to="doctors/legal_docs/cnic/", blank=True, null=True)

    medical_license_doc = models.ImageField(
        upload_to="doctors/legal_docs/license/", blank=True, null=True
    )
    degree_certificate = models.ImageField(
        upload_to="doctors/legal_docs/degrees/", blank=True, null=True
    )

    verification_reference_number = models.CharField(
        max_length=100, blank=True, null=True, help_text="Government / Council verification number"
    )

    date_registered = models.DateTimeField(auto_now_add=True)
    last_updated = models.DateTimeField(auto_now=True)
    is_verified = models.BooleanField(default=False, help_text="Admin verifies doctor")
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"Dr. {self.first_name} {self.last_name}"
