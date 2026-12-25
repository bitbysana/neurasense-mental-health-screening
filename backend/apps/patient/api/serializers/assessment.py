from rest_framework import serializers
from django.contrib.auth import get_user_model

from ...models import Chat, Assessment

User = get_user_model()


class AssessmentSerializer(serializers.ModelSerializer):
    chat_id = serializers.SerializerMethodField()
    report_pdf = serializers.SerializerMethodField()

    class Meta:
        model = Assessment
        fields = [
            "id",
            "test",
            "test_score",
            "result_level",
            "ai_summary",
            "status",
            "taken_at",
            "chat_id",
            "report_pdf",
            "full_answers",
        ]

    def get_chat_id(self, obj):
        if obj.doctor:
            chat = Chat.objects.filter(patient=obj.patient, doctor=obj.doctor).first()
            return chat.id if chat else None
        return None

    def get_report_pdf(self, obj):
        if hasattr(obj, "report") and obj.report.report_pdf:
            return obj.report.report_pdf.url
        return None
