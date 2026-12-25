from rest_framework import serializers
from django.contrib.auth import get_user_model

from ...models import Message, Chat, LiveSession, ContactMessage

User = get_user_model()


class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ["id", "content", "sender_patient", "timestamp"]


class ChatSerializer(serializers.ModelSerializer):

    messages = MessageSerializer(many=True, read_only=True)

    patient_picture = serializers.SerializerMethodField()
    doctor_picture = serializers.SerializerMethodField()

    patient_name = serializers.SerializerMethodField()
    doctor_name = serializers.SerializerMethodField()

    class Meta:
        model = Chat
        fields = [
            "id",
            "patient_name",
            "patient_picture",
            "doctor_name",
            "doctor_picture",
            "messages",
        ]

    def get_patient_picture(self, obj):
        request = self.context.get("request")

        if hasattr(obj.patient, "profile_picture") and obj.patient.profile_picture and request:
            return request.build_absolute_uri(obj.patient.profile_picture.url)
        return None

    def get_doctor_picture(self, obj):
        request = self.context.get("request")

        if (
            obj.doctor
            and hasattr(obj.doctor, "profile_picture")
            and obj.doctor.profile_picture
            and request
        ):
            return request.build_absolute_uri(obj.doctor.profile_picture.url)
        return None

    def get_patient_name(self, obj):
        if obj.patient:
            return f"{obj.patient.first_name} {obj.patient.last_name}".strip()
        return None

    def get_doctor_name(self, obj):
        if obj.doctor:
            return f"Dr. {obj.doctor.first_name} {obj.doctor.last_name}".strip()
        return None


class LiveSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = LiveSession
        fields = "__all__"
        read_only_fields = (
            "id",
            "patient",
            "doctor",
            "status",
            "doctor_confirmed_time",
            "consultation_fee",
            "payment_completed",
            "payment_proof",
            "meeting_link",
            "created_at",
            "updated_at",
        )


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "msg", "created_at"]
        read_only_fields = ["id", "created_at"]
