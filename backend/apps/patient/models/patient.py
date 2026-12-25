from django.db import models
from django.conf import settings

from constants import (
    STIGMA_CHOICES,
    gender_choices,
    RELATIVE_CHOICES,
    SEVERITY_CHOICES,
    TREATMENT_CHOICES,
    blood_group_choices,
    HELP_SEEKING_CHOICES,
    AUTISM_TRAITS_CHOICES,
    LIVING_STATUS_CHOICES,
    PARENTS_ALIVE_CHOICES,
    FAMILY_CONFLICT_CHOICES,
    SUICIDE_HISTORY_CHOICES,
    SELFHARM_HISTORY_CHOICES,
    PARENTS_RELATIONSHIP_CHOICES,
    RELATIONSHIP_QUALITY_CHOICES,
    INTELLECTUAL_DISABILITY_CHOICES,
)


class PatientProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="patient_profile"
    )

    first_name = models.CharField(max_length=30, blank=True)
    last_name = models.CharField(max_length=30, blank=True)
    gender = models.CharField(max_length=1, choices=gender_choices)
    date_of_birth = models.DateField()
    blood_group = models.CharField(max_length=3, choices=blood_group_choices, blank=True, null=True)

    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    country = models.CharField(max_length=100, default="Pakistan")

    profile_picture = models.ImageField(upload_to="patients/profile_pics/", blank=True, null=True)
    date_registered = models.DateTimeField(auto_now_add=True)
    last_updated = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    marital_status = models.CharField(max_length=20, blank=True, null=True)
    ethnicity = models.CharField(
        max_length=100, blank=True, null=True, help_text="Ethnicity / Cultural Background"
    )
    religion = models.CharField(
        max_length=100, blank=True, null=True, help_text="Religion / Beliefs"
    )
    chief_complaint = models.TextField(
        blank=True, null=True, help_text="Chief Complaint / Reason for Visit"
    )

    living_with = models.JSONField(
        default=list, blank=True, help_text="List of people patient lives with"
    )
    number_of_siblings = models.PositiveIntegerField(default=0)
    parents_alive = models.CharField(
        max_length=20, choices=PARENTS_ALIVE_CHOICES, blank=True, null=True
    )
    parents_relationship = models.CharField(
        max_length=30, choices=PARENTS_RELATIONSHIP_CHOICES, blank=True, null=True
    )
    family_relationship_quality = models.PositiveSmallIntegerField(
        choices=RELATIONSHIP_QUALITY_CHOICES, blank=True, null=True
    )
    family_conflict_level = models.CharField(
        max_length=20, choices=FAMILY_CONFLICT_CHOICES, blank=True, null=True
    )
    significant_family_events = models.TextField(
        blank=True, null=True, help_text="Divorce, abuse, migration, trauma, major losses"
    )

    substance_types = models.JSONField(
        default=list, blank=True, help_text="Types of substance use in family"
    )
    substance_detail = models.TextField(
        blank=True, null=True, help_text="Which family members and how it affected the family"
    )
    suicide_history = models.CharField(
        max_length=20, choices=SUICIDE_HISTORY_CHOICES, blank=True, null=True
    )
    selfharm_history = models.CharField(
        max_length=10, choices=SELFHARM_HISTORY_CHOICES, blank=True, null=True
    )
    suicide_detail = models.TextField(
        blank=True, null=True, help_text="Additional context on suicide/self-harm"
    )

    medical_conditions = models.JSONField(
        default=list, blank=True, help_text="Medical conditions present in biological family"
    )
    intellectual_disability_history = models.CharField(
        max_length=10, choices=INTELLECTUAL_DISABILITY_CHOICES, blank=True, null=True
    )
    autism_traits_history = models.CharField(
        max_length=10, choices=AUTISM_TRAITS_CHOICES, blank=True, null=True
    )
    mental_health_stigma = models.CharField(
        max_length=10, choices=STIGMA_CHOICES, blank=True, null=True
    )
    help_seeking_attitude = models.CharField(
        max_length=15, choices=HELP_SEEKING_CHOICES, blank=True, null=True
    )
    adverse_childhood_events = models.JSONField(
        default=list, blank=True, help_text="ACEs present in family history"
    )

    def __str__(self):
        return f"{self.first_name} {self.last_name}" or self.user.username


class PatientFamilyMember(models.Model):

    patient_profile = models.ForeignKey(
        PatientProfile, on_delete=models.CASCADE, related_name="family_members"
    )
    relative_name = models.CharField(max_length=50, choices=RELATIVE_CHOICES)
    living_status = models.CharField(max_length=10, choices=LIVING_STATUS_CHOICES, default="Yes")
    conditions = models.JSONField(
        default=list, blank=True, help_text="List of mental health conditions"
    )
    treatment = models.CharField(max_length=20, choices=TREATMENT_CHOICES, default="Unknown")
    severity = models.CharField(max_length=10, choices=SEVERITY_CHOICES, default="Mild")
    notes = models.TextField(
        blank=True, null=True, help_text="Optional notes about this family member"
    )

    class Meta:
        unique_together = ["patient_profile", "relative_name"]

    def __str__(self):
        return f"{self.relative_name} - {self.patient_profile}"
