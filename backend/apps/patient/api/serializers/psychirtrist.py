from rest_framework import serializers
from django.contrib.auth import get_user_model

from ...models import PatientProfile, PsychiatristProfile, Chat, Assessment
from ..serializers import LiveSessionSerializer, PatientFamilyHistorySerializer

User = get_user_model()


class DoctorProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = PsychiatristProfile
        fields = [
            "id",
            "first_name",
            "last_name",
            "gender",
            "date_of_birth",
            "phone",
            "email",
            "city",
            "country",
            "specialization",
            "qualification",
            "years_of_experience",
            "license_number",
            "consultation_fee",
            "available_online",
            "available_in_person",
            "clinic_address",
            "bio",
            "profile_picture",
            "cnic_number",
            "cnic_front_image",
            "cnic_back_image",
            "medical_license_doc",
            "degree_certificate",
            "verification_reference_number",
            "is_verified",
        ]
        read_only_fields = ["is_verified"]


class AssessmentDoctorSerializer(serializers.ModelSerializer):
    report_pdf = serializers.SerializerMethodField()
    chat_id = serializers.SerializerMethodField()
    latest_live_session = serializers.SerializerMethodField()

    class Meta:
        model = Assessment
        fields = [
            "id",
            "test",
            "test_score",
            "ai_summary",
            "result_level",
            "report_pdf",
            "chat_id",
            "latest_live_session",
        ]

    def get_report_pdf(self, obj):
        report = getattr(obj, "report", None)
        return report.report_pdf.url if report and report.report_pdf else None

    def get_chat_id(self, obj):
        chat = Chat.objects.filter(patient=obj.patient, doctor=obj.doctor).first()
        return chat.id if chat else None

    def get_latest_live_session(self, obj):
        session = (
            obj.patient.live_sessions.filter(doctor=obj.doctor).order_by("-created_at").first()
        )
        if session:
            return LiveSessionSerializer(session).data
        return None


class AssessmentReportDoctorSerializer(serializers.Serializer):
    assessment_id = serializers.IntegerField(source="assessment.id")
    ai_summary = serializers.CharField(source="assessment.ai_summary")
    patient = serializers.SerializerMethodField()
    report = serializers.SerializerMethodField()

    def get_patient(self, obj):
        patient = obj["assessment"].patient
        return {
            "id": patient.id,
            "first_name": patient.first_name,
            "last_name": patient.last_name,
            "profile_picture": patient.profile_picture.url if patient.profile_picture else None,
        }

    def get_report(self, obj):
        report = obj["report"]
        return {
            "final_summary": report.final_summary,
            "final_recommendations": report.final_recommendations,
            "report_pdf": report.report_pdf.url if report.report_pdf else None,
        }


class PatientDetailSerializer(serializers.ModelSerializer):
    assessments = serializers.SerializerMethodField()
    user_email = serializers.EmailField(source="user.email")
    contact_number = serializers.CharField(source="user.contact_number")
    family_history = PatientFamilyHistorySerializer(source="*", read_only=True)

    class Meta:
        model = PatientProfile
        fields = [
            "id",
            "first_name",
            "last_name",
            "profile_picture",
            "user_email",
            "contact_number",
            "assessments",
            "family_history",
        ]

    def get_assessments(self, obj):
        assessments = obj.assessments.filter(doctor=self.context["doctor"])
        return AssessmentDoctorSerializer(assessments, many=True).data
