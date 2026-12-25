from django.db import models

from .patient import PatientProfile
from constants import status_choices
from .psychirtrist import PsychiatristProfile


class Chat(models.Model):
    patient = models.ForeignKey(PatientProfile, on_delete=models.CASCADE, related_name="chats")
    doctor = models.ForeignKey(
        PsychiatristProfile, on_delete=models.SET_NULL, null=True, blank=True, related_name="chats"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Chat: {self.patient} - {self.doctor}"


class Message(models.Model):
    chat = models.ForeignKey(Chat, on_delete=models.CASCADE, related_name="messages")
    sender_patient = models.BooleanField(default=True)
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        sender = "Patient" if self.sender_patient else "Doctor"
        return f"{sender}: {self.content[:20]}"


class LiveSession(models.Model):
    patient = models.ForeignKey(
        PatientProfile, on_delete=models.CASCADE, related_name="live_sessions"
    )
    doctor = models.ForeignKey(
        PsychiatristProfile, on_delete=models.CASCADE, related_name="live_sessions"
    )
    patient_requested_time = models.DateTimeField(help_text="Time requested by patient")
    doctor_confirmed_time = models.DateTimeField(
        blank=True, null=True, help_text="Final time confirmed by doctor"
    )
    duration_minutes = models.PositiveIntegerField(default=30)
    consultation_fee = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        blank=True,
        null=True,
    )
    payment_completed = models.BooleanField(default=False)
    payment_proof = models.ImageField(
        upload_to="payments/proofs/", blank=True, null=True, help_text="Screenshot or receipt"
    )
    meeting_link = models.URLField(blank=True, null=True, help_text="Zoom / Google Meet link")
    status = models.CharField(max_length=20, choices=status_choices, default="requested")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Live Session: {self.patient} with {self.doctor}"


class ContactMessage(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    msg = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.email}"
