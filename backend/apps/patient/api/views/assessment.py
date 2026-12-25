from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from ...utils import generate_assessment_pdf
from ...models import Assessment, AssessmentReport
from config.auth.permissions import HasPatientProfile, HasPsychiatristProfile
from ..serializers import AssessmentSerializer, AssessmentReportDoctorSerializer


class AssessmentDetailAPI(APIView):
    permission_classes = [HasPatientProfile]

    def get(self, request, assessment_id):
        assessment = get_object_or_404(
            Assessment, id=assessment_id, patient=request.user.patient_profile
        )
        return Response(AssessmentSerializer(assessment).data)


class DoctorAssessmentDetailAPI(APIView):
    permission_classes = [HasPsychiatristProfile]

    def get_assessment(self, request, assessment_id):
        return get_object_or_404(
            Assessment, id=assessment_id, doctor=request.user.psychiatrist_profile
        )

    def get(self, request, assessment_id):
        assessment = self.get_assessment(request, assessment_id)
        report, _ = AssessmentReport.objects.get_or_create(assessment=assessment)
        serializer = AssessmentReportDoctorSerializer({"assessment": assessment, "report": report})
        return Response(serializer.data)

    def post(self, request, assessment_id):
        assessment = self.get_assessment(request, assessment_id)
        report, _ = AssessmentReport.objects.get_or_create(assessment=assessment)

        report.final_summary = request.data.get("final_summary", "")
        report.final_recommendations = request.data.get("final_recommendations", "")
        report.doctor_verified = True
        report.save()

        generate_assessment_pdf(report)

        serializer = AssessmentReportDoctorSerializer({"assessment": assessment, "report": report})
        return Response(serializer.data)
