from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="PsychiatristProfile",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("first_name", models.CharField(max_length=30)),
                ("last_name", models.CharField(max_length=30)),
                (
                    "gender",
                    models.CharField(
                        choices=[("M", "Male"), ("F", "Female"), ("O", "Other")], max_length=1
                    ),
                ),
                ("date_of_birth", models.DateField(blank=True, null=True)),
                (
                    "bio",
                    models.TextField(
                        blank=True, help_text="Short professional introduction", null=True
                    ),
                ),
                ("phone", models.CharField(max_length=20)),
                ("email", models.EmailField(blank=True, max_length=254, null=True)),
                ("clinic_address", models.TextField(blank=True, null=True)),
                ("city", models.CharField(blank=True, max_length=100, null=True)),
                ("country", models.CharField(default="Pakistan", max_length=100)),
                (
                    "profile_picture",
                    models.ImageField(blank=True, null=True, upload_to="doctors/profile_pics/"),
                ),
                (
                    "specialization",
                    models.CharField(
                        choices=[
                            ("psychiatrist", "Psychiatrist"),
                            ("psychologist", "Psychologist"),
                            ("therapist", "Therapist"),
                            ("counselor", "Counselor"),
                        ],
                        max_length=20,
                    ),
                ),
                (
                    "qualification",
                    models.CharField(
                        help_text="e.g. MBBS, FCPS (Psychiatry), PhD Psychology", max_length=255
                    ),
                ),
                ("years_of_experience", models.PositiveIntegerField(default=0)),
                (
                    "license_number",
                    models.CharField(
                        help_text="PMDC / PMC / Psychology Council License",
                        max_length=100,
                        unique=True,
                    ),
                ),
                (
                    "consultation_fee",
                    models.DecimalField(
                        decimal_places=2, help_text="Fee per session", max_digits=8
                    ),
                ),
                ("available_online", models.BooleanField(default=True)),
                ("available_in_person", models.BooleanField(default=True)),
                ("date_registered", models.DateTimeField(auto_now_add=True)),
                ("last_updated", models.DateTimeField(auto_now=True)),
                (
                    "is_verified",
                    models.BooleanField(default=False, help_text="Admin verifies doctor"),
                ),
                ("is_active", models.BooleanField(default=True)),
                (
                    "user",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="psychiatrist_profile",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="PatientProfile",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("first_name", models.CharField(blank=True, max_length=30)),
                ("last_name", models.CharField(blank=True, max_length=30)),
                (
                    "gender",
                    models.CharField(
                        choices=[("M", "Male"), ("F", "Female"), ("O", "Other")], max_length=1
                    ),
                ),
                ("date_of_birth", models.DateField()),
                (
                    "blood_group",
                    models.CharField(
                        blank=True,
                        choices=[
                            ("A+", "A+"),
                            ("A-", "A-"),
                            ("B+", "B+"),
                            ("B-", "B-"),
                            ("AB+", "AB+"),
                            ("AB-", "AB-"),
                            ("O+", "O+"),
                            ("O-", "O-"),
                        ],
                        max_length=3,
                        null=True,
                    ),
                ),
                ("phone", models.CharField(max_length=20)),
                ("email", models.EmailField(blank=True, max_length=254, null=True)),
                ("address", models.TextField(blank=True, null=True)),
                ("city", models.CharField(blank=True, max_length=100, null=True)),
                ("country", models.CharField(default="Pakistan", max_length=100)),
                (
                    "profile_picture",
                    models.ImageField(blank=True, null=True, upload_to="patients/profile_pics/"),
                ),
                ("date_registered", models.DateTimeField(auto_now_add=True)),
                ("last_updated", models.DateTimeField(auto_now=True)),
                ("is_active", models.BooleanField(default=True)),
                (
                    "has_mental_health_diagnosis",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                ("mental_health_diagnosis_details", models.TextField(blank=True, null=True)),
                (
                    "current_psychological_symptoms",
                    models.TextField(
                        blank=True,
                        help_text="Anxiety, depression, mood swings, hallucinations, etc.",
                        null=True,
                    ),
                ),
                (
                    "past_psychiatric_treatment",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                ("psychiatric_treatment_details", models.TextField(blank=True, null=True)),
                (
                    "family_history_depression",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_anxiety",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_bipolar",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_schizophrenia",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_personality_disorder",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                ("family_history_ptsd", models.BooleanField(blank=True, default=False, null=True)),
                ("family_history_adhd", models.BooleanField(blank=True, default=False, null=True)),
                (
                    "family_history_autism",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_dementia",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_intellectual_disability",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_mental_health_details",
                    models.TextField(
                        blank=True, help_text="Who, age of onset, treatment, outcome", null=True
                    ),
                ),
                (
                    "family_history_epilepsy",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_stroke",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_parkinsons",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_genetic_disorders",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                ("family_medical_history_details", models.TextField(blank=True, null=True)),
                (
                    "family_history_alcohol_use",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_drug_use",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_prescription_abuse",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "substance_use_impact_on_family",
                    models.TextField(
                        blank=True, help_text="Violence, neglect, financial issues, etc.", null=True
                    ),
                ),
                (
                    "family_history_suicide_attempt",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_completed_suicide",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_self_harm",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                ("suicide_history_details", models.TextField(blank=True, null=True)),
                (
                    "family_history_domestic_violence",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_emotional_abuse",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_physical_abuse",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_sexual_abuse",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_neglect",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_history_war_or_displacement",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                ("trauma_details", models.TextField(blank=True, null=True)),
                (
                    "parenting_style",
                    models.CharField(
                        blank=True,
                        choices=[
                            ("authoritative", "Authoritative"),
                            ("authoritarian", "Authoritarian"),
                            ("permissive", "Permissive"),
                            ("neglectful", "Neglectful"),
                        ],
                        max_length=20,
                        null=True,
                    ),
                ),
                (
                    "family_communication_style",
                    models.CharField(
                        blank=True, help_text="Open, closed, conflictual", max_length=100, null=True
                    ),
                ),
                ("family_relationship_quality", models.TextField(blank=True, null=True)),
                (
                    "family_stigma_about_mental_health",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                (
                    "family_support_system",
                    models.BooleanField(blank=True, default=False, null=True),
                ),
                ("strong_family_bonds", models.BooleanField(blank=True, default=False, null=True)),
                ("community_support", models.BooleanField(blank=True, default=False, null=True)),
                ("protective_factors_notes", models.TextField(blank=True, null=True)),
                ("patient_reflection_on_family", models.TextField(blank=True, null=True)),
                (
                    "user",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="patient_profile",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
        ),
    ]
