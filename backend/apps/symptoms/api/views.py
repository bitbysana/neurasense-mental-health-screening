from rest_framework.views import APIView
from rest_framework.response import Response

from apps.symptoms.tests_data import TESTS
from apps.patient.models import Assessment, Chat
from apps.patient.utils import get_assigned_doctor
from config.auth.permissions import HasPatientProfile
from apps.symptoms.services import (
    CRISIS,
    NEUTRAL,
    score_test,
    build_answers,
    predict_scale,
    screen_message,
)

SCREENED_RESPONSES = {
    CRISIS: {
        "score": 100,
        "level": "Critical Distress",
        "note": "Flagged by security layer.",
        "question": "Crisis Intercept",
        "answer": "Alert",
        "reply": "I hear how overwhelmed you are, and it sounds like you are going through an incredibly critical moment. Please know you are not alone. Please contact a local crisis support helpline or a trusted mental health professional immediately.",
    },
    NEUTRAL: {
        "score": 0,
        "level": "Normal Routine / No Distress Detected",
        "note": "Flagged as standard routine.",
        "question": "Neutral Intercept",
        "answer": "Routine",
        "reply": "Thank you for sharing. It sounds like a regular daily life activity or standard routine. How else can I help you today?",
    },
}


def save_assessment(patient, **fields):
    doctor = get_assigned_doctor()
    assessment = Assessment.objects.create(patient=patient, doctor=doctor, **fields)

    if doctor and not Chat.objects.filter(patient=patient, doctor=doctor).exists():
        Chat.objects.create(patient=patient, doctor=doctor)

    return assessment


class ChatbotAPI(APIView):
    permission_classes = [HasPatientProfile]

    def post(self, request):
        user_input = str(request.data.get("message") or "").strip()
        if not user_input:
            return Response({"error": "Message input cannot be empty."}, status=400)

        status = screen_message(user_input)
        if status in SCREENED_RESPONSES:
            return self.screened_response(request.user.patient_profile, status, user_input)

        prediction = predict_scale(user_input)
        confidence = f"{prediction.confidence * 100:.2f}%"

        if prediction.is_uncertain or prediction.label not in TESTS:
            return Response(
                {
                    "label": "Not matched",
                    "confidence": confidence,
                    "test_key": None,
                    "doctor_reply": "Thank you for sharing. Could you please give me more description about what you are dealing with?",
                }
            )

        return Response(
            {
                "label": prediction.label,
                "confidence": confidence,
                "test_key": prediction.label,
            }
        )

    def screened_response(self, patient, status, user_input):
        screened = SCREENED_RESPONSES[status]
        save_assessment(
            patient,
            test=status,
            test_score=screened["score"],
            result_level=screened["level"],
            ai_summary=f"User phrase: '{user_input}' - {screened['note']}",
            full_answers=[
                {
                    "question": screened["question"],
                    "options": [screened["answer"]],
                    "selected": screened["answer"],
                }
            ],
        )

        return Response(
            {
                "label": status,
                "confidence": "100.00%",
                "test_key": None,
                "doctor_reply": screened["reply"],
            }
        )


class GetTestAPI(APIView):
    permission_classes = [HasPatientProfile]

    def get(self, request, test_name):
        patient = request.user.patient_profile
        test = TESTS.get(test_name)

        if not test:
            return Response({"error": "Invalid test"}, status=404)

        return Response(
            {
                "title": test["title"],
                "patient_name": f"{patient.first_name} {patient.last_name}",
                "discription": test["description"],
                "instructions": test["instructions"],
                "questions": test["questions"],
                "options": test["options"],
                "references": test["references"],
                "explaination": test["explanation"],
            }
        )


class SubmitTestAPI(APIView):
    permission_classes = [HasPatientProfile]

    def post(self, request, test_name):
        test = TESTS.get(test_name)

        if not test:
            return Response({"error": "Invalid test"}, status=404)

        patient = request.user.patient_profile
        total_score, severity = score_test(test, request.data)
        full_answers = build_answers(test, request.data)

        save_assessment(
            patient,
            test=test_name,
            test_score=total_score,
            result_level=severity,
            ai_summary=f"{test_name} score {total_score}",
            full_answers=full_answers,
        )

        return Response(
            {
                "test_name": test_name,
                "test_title": test["title"],
                "patient_id": patient.id,
                "patient_name": f"{patient.first_name} {patient.last_name}",
                "patient_profile": (
                    request.build_absolute_uri(patient.profile_picture.url)
                    if patient.profile_picture
                    else None
                ),
                "score": total_score,
                "severity": severity,
                "questions": full_answers,
            }
        )
