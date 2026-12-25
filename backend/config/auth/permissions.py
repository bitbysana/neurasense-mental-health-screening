from rest_framework.permissions import IsAuthenticated


class IsPatient(IsAuthenticated):
    message = "Only patients can access this endpoint."

    def has_permission(self, request, view):
        return super().has_permission(request, view) and bool(request.user.is_patient)


class IsPsychiatrist(IsAuthenticated):
    message = "Only doctors can access this endpoint."

    def has_permission(self, request, view):
        return super().has_permission(request, view) and bool(request.user.is_psychiatrist)


class HasPatientProfile(IsPatient):
    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        self.message = "Complete your patient profile first."
        return hasattr(request.user, "patient_profile")


class HasPsychiatristProfile(IsPsychiatrist):
    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        self.message = "Complete your doctor profile first."
        return hasattr(request.user, "psychiatrist_profile")
