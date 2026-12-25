from django.db import models

from .patient import PatientProfile
from constants import live_session_choices
from .psychirtrist import PsychiatristProfile


class Assessment(models.Model):
    patient = models.ForeignKey(
        PatientProfile, on_delete=models.CASCADE, related_name="assessments"
    )
    doctor = models.ForeignKey(
        PsychiatristProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assessments",
    )
    test = models.CharField(
        max_length=255, help_text="Name of AI-recommended test (e.g. PHQ-9, GAD-7)"
    )
    test_score = models.PositiveIntegerField(help_text="Numeric result of the test")
    result_level = models.CharField(
        max_length=255, help_text="Severity band of the submitted questionnaire"
    )
    full_answers = models.JSONField(null=True, blank=True)
    ai_summary = models.TextField(help_text="AI-generated explanation of test result")
    doctor_notes = models.TextField(blank=True, null=True)
    recommendations = models.TextField(blank=True, null=True)
    status = models.CharField(
        max_length=20,
        choices=live_session_choices,
        default="completed",
    )
    taken_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.patient} - {self.test} ({self.test_score})"


class AssessmentReport(models.Model):
    assessment = models.OneToOneField(Assessment, on_delete=models.CASCADE, related_name="report")
    final_summary = models.TextField()
    final_recommendations = models.TextField()
    report_pdf = models.FileField(upload_to="assessment_reports/", blank=True, null=True)
    doctor_verified = models.BooleanField(default=False)
    generated_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Report - {self.assessment.test}"
