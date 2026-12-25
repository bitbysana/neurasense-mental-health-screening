from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ("patient", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Assessment",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "test",
                    models.CharField(
                        help_text="Name of AI-recommended test (e.g. PHQ-9, GAD-7)", max_length=255
                    ),
                ),
                ("test_score", models.PositiveIntegerField(help_text="Numeric result of the test")),
                (
                    "result_level",
                    models.CharField(
                        choices=[
                            ("normal", "Normal"),
                            ("mild", "Mild"),
                            ("moderate", "Moderate"),
                            ("severe", "Severe"),
                        ],
                        help_text="AI calculated result level",
                        max_length=10,
                    ),
                ),
                (
                    "ai_summary",
                    models.TextField(help_text="AI-generated explanation of test result"),
                ),
                ("doctor_notes", models.TextField(blank=True, null=True)),
                ("recommendations", models.TextField(blank=True, null=True)),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("pending", "Pending"),
                            ("completed", "Completed"),
                            ("reviewed", "Reviewed"),
                        ],
                        default="completed",
                        max_length=20,
                    ),
                ),
                ("taken_at", models.DateTimeField(auto_now_add=True)),
                (
                    "doctor",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="assessments",
                        to="patient.psychiatristprofile",
                    ),
                ),
                (
                    "patient",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="assessments",
                        to="patient.patientprofile",
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="Chat",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "doctor",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="chats",
                        to="patient.psychiatristprofile",
                    ),
                ),
                (
                    "patient",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="chats",
                        to="patient.patientprofile",
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="Message",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("sender_patient", models.BooleanField(default=True)),
                ("content", models.TextField()),
                ("timestamp", models.DateTimeField(auto_now_add=True)),
                (
                    "chat",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="messages",
                        to="patient.chat",
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="LiveSession",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "patient_requested_time",
                    models.DateTimeField(help_text="Time requested by patient"),
                ),
                (
                    "doctor_confirmed_time",
                    models.DateTimeField(
                        blank=True, help_text="Final time confirmed by doctor", null=True
                    ),
                ),
                ("duration_minutes", models.PositiveIntegerField(default=30)),
                (
                    "consultation_fee",
                    models.DecimalField(blank=True, decimal_places=2, max_digits=8, null=True),
                ),
                ("payment_completed", models.BooleanField(default=False)),
                (
                    "payment_proof",
                    models.ImageField(
                        blank=True,
                        help_text="Screenshot or receipt",
                        null=True,
                        upload_to="payments/proofs/",
                    ),
                ),
                (
                    "meeting_link",
                    models.URLField(blank=True, help_text="Zoom / Google Meet link", null=True),
                ),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("requested", "Requested"),
                            ("awaiting_payment", "Awaiting Payment"),
                            ("payment_submitted", "Payment Submitted"),
                            ("accepted", "Accepted by Doctor"),
                            ("rejected", "Rejected"),
                            ("completed", "Completed"),
                            ("cancelled", "Cancelled"),
                        ],
                        default="requested",
                        max_length=20,
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "doctor",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="live_sessions",
                        to="patient.psychiatristprofile",
                    ),
                ),
                (
                    "patient",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="live_sessions",
                        to="patient.patientprofile",
                    ),
                ),
            ],
        ),
        migrations.CreateModel(
            name="AssessmentReport",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("final_summary", models.TextField()),
                ("final_recommendations", models.TextField()),
                (
                    "report_pdf",
                    models.FileField(blank=True, null=True, upload_to="assessment_reports/"),
                ),
                ("doctor_verified", models.BooleanField(default=False)),
                ("generated_at", models.DateTimeField(auto_now_add=True)),
                (
                    "assessment",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="report",
                        to="patient.assessment",
                    ),
                ),
            ],
        ),
    ]
