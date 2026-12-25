from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from ...models import PatientProfile, PsychiatristProfile
from config.auth.permissions import HasPsychiatristProfile, IsPsychiatrist
from ..serializers import (
    DoctorProfileSerializer,
    PatientDetailSerializer,
    PatientProfileSerializer,
)


class DoctorProfileAPI(APIView):
    permission_classes = [IsPsychiatrist]

    def get(self, request):
        try:
            profile = PsychiatristProfile.objects.get(user=request.user)
            serializer = DoctorProfileSerializer(profile)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except PsychiatristProfile.DoesNotExist:
            return Response({}, status=status.HTTP_200_OK)

    def post(self, request):
        if PsychiatristProfile.objects.filter(user=request.user).exists():
            return Response(
                {"detail": "Profile already exists. Use update."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = DoctorProfileSerializer(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def put(self, request):
        try:
            profile = PsychiatristProfile.objects.get(user=request.user)
        except PsychiatristProfile.DoesNotExist:
            return Response(
                {"detail": "Profile does not exist."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = DoctorProfileSerializer(
            profile,
            data=request.data,
            partial=True,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


class DoctorDashboardAPI(APIView):
    permission_classes = [IsPsychiatrist]

    def get(self, request):
        try:
            doctor = request.user.psychiatrist_profile
            serializer = DoctorProfileSerializer(doctor)
            return Response(serializer.data)
        except PsychiatristProfile.DoesNotExist:
            return Response({"error": "Doctor profile not found."}, status=404)


class DoctorPatientDetailAPI(APIView):
    permission_classes = [HasPsychiatristProfile]

    def get(self, request, patient_id):
        doctor = request.user.psychiatrist_profile
        patient = get_object_or_404(
            PatientProfile.objects.filter(assessments__doctor=doctor).distinct(), id=patient_id
        )
        serializer = PatientDetailSerializer(patient, context={"doctor": doctor})
        return Response(serializer.data)


class LinkedPatientsAPI(APIView):
    permission_classes = [HasPsychiatristProfile]

    def get(self, request):
        linked_patients = PatientProfile.objects.filter(
            assessments__doctor=request.user.psychiatrist_profile
        ).distinct()
        serializer = PatientProfileSerializer(linked_patients, many=True)
        return Response(serializer.data)
