from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status

from ...models import PatientProfile
from config.auth.permissions import HasPatientProfile, IsPatient
from ..serializers import (
    AssessmentSerializer,
    PatientProfileSerializer,
    PatientFamilyHistorySerializer,
)


class PatientProfileAPI(APIView):
    permission_classes = [IsPatient]

    def get(self, request):
        try:
            profile = PatientProfile.objects.get(user=request.user)
            serializer = PatientProfileSerializer(profile)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except PatientProfile.DoesNotExist:
            return Response({}, status=status.HTTP_200_OK)

    def post(self, request):
        if PatientProfile.objects.filter(user=request.user).exists():
            return Response(
                {"detail": "Profile already exists. Use update."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = PatientProfileSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def put(self, request):
        try:
            profile = PatientProfile.objects.get(user=request.user)
        except PatientProfile.DoesNotExist:
            return Response(
                {"detail": "Profile does not exist."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = PatientProfileSerializer(
            profile,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


class PatientDashboardAPI(APIView):
    permission_classes = [HasPatientProfile]

    def get(self, request):
        patient = request.user.patient_profile
        assessments = patient.assessments.all().order_by("-taken_at")

        return Response(
            {
                "profile": PatientProfileSerializer(patient).data,
                "assessments": AssessmentSerializer(assessments, many=True).data,
            }
        )


class PatientFamilyHistoryAPI(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def _check_is_patient(self, user):
        if not getattr(user, "is_patient", False):
            return Response(
                {"detail": "Only patients can access this endpoint."},
                status=status.HTTP_403_FORBIDDEN,
            )
        return None

    def get(self, request):
        error = self._check_is_patient(request.user)
        if error:
            return error

        try:
            profile = PatientProfile.objects.get(user=request.user)
            serializer = PatientFamilyHistorySerializer(profile)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except PatientProfile.DoesNotExist:
            return Response({}, status=status.HTTP_200_OK)

    def post(self, request):
        error = self._check_is_patient(request.user)
        if error:
            return error

        profile = PatientProfile.objects.filter(user=request.user).first()
        created = profile is None
        serializer = PatientFamilyHistorySerializer(
            profile,
            data=request.data,
            partial=not created,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(
            serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK
        )

    def put(self, request):
        error = self._check_is_patient(request.user)
        if error:
            return error

        try:
            profile = PatientProfile.objects.get(user=request.user)
        except PatientProfile.DoesNotExist:
            return Response({"detail": "Profile does not exist."}, status=status.HTTP_404_NOT_FOUND)

        serializer = PatientFamilyHistorySerializer(
            profile,
            data=request.data,
            partial=True,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
