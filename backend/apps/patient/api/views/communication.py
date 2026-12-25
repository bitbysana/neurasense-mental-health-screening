from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status

from ...models import Assessment, Chat, Message, LiveSession
from config.auth.permissions import HasPatientProfile, HasPsychiatristProfile
from ..serializers import (
    ChatSerializer,
    LiveSessionSerializer,
    ContactMessageSerializer,
)


class ChatDetailAPI(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, chat_id):
        chat = get_object_or_404(Chat, id=chat_id)

        user_is_patient = hasattr(request.user, "patient_profile")
        user_is_doctor = hasattr(request.user, "psychiatrist_profile")

        if user_is_patient and chat.patient != request.user.patient_profile:
            return Response({"error": "Forbidden"}, status=403)
        elif user_is_doctor and chat.doctor != request.user.psychiatrist_profile:
            return Response({"error": "Forbidden"}, status=403)
        elif not user_is_patient and not user_is_doctor:
            return Response({"error": "User has no profile"}, status=400)

        serializer = ChatSerializer(chat, context={"request": request})

        return Response(serializer.data)


class SendMessageAPI(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, chat_id):
        chat = get_object_or_404(Chat, id=chat_id)

        user_is_patient = hasattr(request.user, "patient_profile")
        user_is_doctor = hasattr(request.user, "psychiatrist_profile")

        if user_is_patient and chat.patient != request.user.patient_profile:
            return Response({"error": "Forbidden"}, status=403)
        elif user_is_doctor and chat.doctor != request.user.psychiatrist_profile:
            return Response({"error": "Forbidden"}, status=403)
        elif not user_is_patient and not user_is_doctor:
            return Response({"error": "User has no profile"}, status=400)

        sender_patient = user_is_patient

        content = str(request.data.get("content") or "").strip()
        if not content:
            return Response(
                {"error": "Message cannot be empty."}, status=status.HTTP_400_BAD_REQUEST
            )

        Message.objects.create(chat=chat, sender_patient=sender_patient, content=content)

        return Response({"success": True})


class PatientLiveSessionAPI(APIView):
    permission_classes = [HasPatientProfile]

    def get(self, request, assessment_id):
        assessment = get_object_or_404(
            Assessment, id=assessment_id, patient=request.user.patient_profile
        )
        doctor = assessment.doctor

        sessions = LiveSession.objects.filter(patient=assessment.patient, doctor=doctor).order_by(
            "-created_at"
        )
        current_session = sessions.filter(
            status__in=["requested", "awaiting_payment", "payment_submitted"]
        ).first()

        previous_sessions = sessions.exclude(id=current_session.id) if current_session else sessions

        return Response(
            {
                "assessment": assessment.id,
                "current_session": (
                    LiveSessionSerializer(current_session).data if current_session else None
                ),
                "previous_sessions": LiveSessionSerializer(previous_sessions, many=True).data,
            }
        )

    def post(self, request, assessment_id):
        assessment = get_object_or_404(
            Assessment, id=assessment_id, patient=request.user.patient_profile
        )
        if assessment.doctor is None:
            return Response(
                {"error": "No doctor is linked to this assessment yet."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = LiveSessionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(patient=assessment.patient, doctor=assessment.doctor, status="requested")
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class PatientPaymentAPI(APIView):
    permission_classes = [HasPatientProfile]

    def post(self, request, session_id):
        session = get_object_or_404(
            LiveSession, id=session_id, patient=request.user.patient_profile
        )
        payment_proof = request.FILES.get("payment_proof")
        if not payment_proof:
            return Response(
                {"error": "Payment proof is required."}, status=status.HTTP_400_BAD_REQUEST
            )
        if session.status not in ("awaiting_payment", "payment_submitted"):
            return Response(
                {"error": "This session is not awaiting payment."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        session.payment_proof = payment_proof
        session.payment_completed = True
        session.status = "payment_submitted"
        session.full_clean()
        session.save()
        return Response({"success": True})


class DoctorLiveSessionAPI(APIView):
    permission_classes = [HasPsychiatristProfile]

    def get(self, request, session_id):
        session = get_object_or_404(
            LiveSession, id=session_id, doctor=request.user.psychiatrist_profile
        )
        previous_sessions = LiveSession.objects.filter(
            patient=session.patient, doctor=session.doctor
        ).exclude(id=session.id)
        return Response(
            {
                "session": LiveSessionSerializer(session).data,
                "previous_sessions": LiveSessionSerializer(previous_sessions, many=True).data,
            }
        )

    def post(self, request, session_id):
        session = get_object_or_404(
            LiveSession, id=session_id, doctor=request.user.psychiatrist_profile
        )
        action = request.data.get("action")

        if action == "respond":
            session.doctor_confirmed_time = request.data.get("doctor_confirmed_time")
            session.consultation_fee = request.data.get("consultation_fee")
            session.status = "awaiting_payment"

        elif action == "accept":
            session.meeting_link = request.data.get("meeting_link")
            session.status = "accepted"

        elif action == "reject":
            session.status = "rejected"

        elif action == "complete":
            session.status = "completed"

        elif action == "cancel":
            session.status = "cancelled"

        session.save()
        return Response(LiveSessionSerializer(session).data)


class ContactMessageAPI(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"success": True, "message": "Message sent successfully", "data": serializer.data},
            status=status.HTTP_201_CREATED,
        )
