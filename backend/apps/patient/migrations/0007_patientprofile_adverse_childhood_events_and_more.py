from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ("patient", "0006_remove_patientprofile_community_support_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="patientprofile",
            name="adverse_childhood_events",
            field=models.JSONField(
                blank=True, default=list, help_text="ACEs present in family history"
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="autism_traits_history",
            field=models.CharField(
                blank=True,
                choices=[("No", "No"), ("Yes", "Yes"), ("Unknown", "Unknown")],
                max_length=10,
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="chief_complaint",
            field=models.TextField(
                blank=True, help_text="Chief Complaint / Reason for Visit", null=True
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="ethnicity",
            field=models.CharField(
                blank=True, help_text="Ethnicity / Cultural Background", max_length=100, null=True
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="family_conflict_level",
            field=models.CharField(
                blank=True,
                choices=[
                    ("None", "None"),
                    ("Mild", "Mild"),
                    ("Moderate", "Moderate"),
                    ("Severe", "Severe"),
                ],
                max_length=20,
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="family_relationship_quality",
            field=models.PositiveSmallIntegerField(
                blank=True,
                choices=[
                    (1, "Very poor"),
                    (2, "Poor"),
                    (3, "Average"),
                    (4, "Good"),
                    (5, "Very close"),
                ],
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="help_seeking_attitude",
            field=models.CharField(
                blank=True,
                choices=[
                    ("Supportive", "Supportive"),
                    ("Neutral", "Neutral"),
                    ("Discouraging", "Discouraging"),
                ],
                max_length=15,
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="intellectual_disability_history",
            field=models.CharField(
                blank=True,
                choices=[("No", "No"), ("Yes", "Yes"), ("Unknown", "Unknown")],
                max_length=10,
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="living_with",
            field=models.JSONField(
                blank=True, default=list, help_text="List of people patient lives with"
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="marital_status",
            field=models.CharField(blank=True, max_length=20, null=True),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="medical_conditions",
            field=models.JSONField(
                blank=True,
                default=list,
                help_text="Medical conditions present in biological family",
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="mental_health_stigma",
            field=models.CharField(
                blank=True,
                choices=[
                    ("None", "None"),
                    ("Some", "Some"),
                    ("High", "High"),
                    ("Very high", "Very High"),
                ],
                max_length=10,
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="number_of_siblings",
            field=models.PositiveIntegerField(default=0),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="parents_alive",
            field=models.CharField(
                blank=True,
                choices=[
                    ("Both alive", "Both alive"),
                    ("Father deceased", "Father deceased"),
                    ("Mother deceased", "Mother deceased"),
                    ("Both deceased", "Both deceased"),
                ],
                max_length=20,
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="parents_relationship",
            field=models.CharField(
                blank=True,
                choices=[
                    ("Married/Together", "Married / Together"),
                    ("Divorced/Separated", "Divorced / Separated"),
                    ("Never married", "Never married"),
                ],
                max_length=30,
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="religion",
            field=models.CharField(
                blank=True, help_text="Religion / Beliefs", max_length=100, null=True
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="selfharm_history",
            field=models.CharField(
                blank=True,
                choices=[("No", "No"), ("Yes", "Yes"), ("Unknown", "Unknown")],
                max_length=10,
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="significant_family_events",
            field=models.TextField(
                blank=True, help_text="Divorce, abuse, migration, trauma, major losses", null=True
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="substance_detail",
            field=models.TextField(
                blank=True,
                help_text="Which family members and how it affected the family",
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="substance_types",
            field=models.JSONField(
                blank=True, default=list, help_text="Types of substance use in family"
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="suicide_detail",
            field=models.TextField(
                blank=True, help_text="Additional context on suicide/self-harm", null=True
            ),
        ),
        migrations.AddField(
            model_name="patientprofile",
            name="suicide_history",
            field=models.CharField(
                blank=True,
                choices=[
                    ("No", "No"),
                    ("Yes - attempt", "Yes (attempt)"),
                    ("Yes - completed", "Yes (completed)"),
                    ("Unknown", "Unknown"),
                ],
                max_length=20,
                null=True,
            ),
        ),
        migrations.CreateModel(
            name="PatientFamilyMember",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "relative_name",
                    models.CharField(
                        choices=[
                            ("Father", "Father"),
                            ("Mother", "Mother"),
                            ("Paternal Grandfather", "Paternal Grandfather"),
                            ("Paternal Grandmother", "Paternal Grandmother"),
                            ("Maternal Grandfather", "Maternal Grandfather"),
                            ("Maternal Grandmother", "Maternal Grandmother"),
                            ("Brother (1)", "Brother (1)"),
                            ("Brother (2)", "Brother (2)"),
                            ("Sister (1)", "Sister (1)"),
                            ("Sister (2)", "Sister (2)"),
                            ("Paternal Uncle", "Paternal Uncle"),
                            ("Paternal Aunt", "Paternal Aunt"),
                            ("Maternal Uncle", "Maternal Uncle"),
                            ("Maternal Aunt", "Maternal Aunt"),
                        ],
                        max_length=50,
                    ),
                ),
                (
                    "living_status",
                    models.CharField(
                        choices=[("Yes", "Yes"), ("No", "No"), ("Unknown", "Unknown")],
                        default="Yes",
                        max_length=10,
                    ),
                ),
                (
                    "conditions",
                    models.JSONField(
                        blank=True, default=list, help_text="List of mental health conditions"
                    ),
                ),
                (
                    "treatment",
                    models.CharField(
                        choices=[
                            ("Unknown", "Unknown"),
                            ("No", "No"),
                            ("Medication", "Medication"),
                            ("Therapy", "Therapy"),
                            ("Both", "Both"),
                            ("Hospitalized", "Hospitalized"),
                        ],
                        default="Unknown",
                        max_length=20,
                    ),
                ),
                (
                    "severity",
                    models.CharField(
                        choices=[
                            ("Mild", "Mild"),
                            ("Moderate", "Moderate"),
                            ("Severe", "Severe"),
                            ("Unknown", "Unknown"),
                        ],
                        default="Mild",
                        max_length=10,
                    ),
                ),
                (
                    "notes",
                    models.TextField(
                        blank=True, help_text="Optional notes about this family member", null=True
                    ),
                ),
                (
                    "patient_profile",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="family_members",
                        to="patient.patientprofile",
                    ),
                ),
            ],
            options={
                "unique_together": {("patient_profile", "relative_name")},
            },
        ),
    ]
