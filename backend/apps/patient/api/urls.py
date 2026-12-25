from django.urls import path

from .views import *

urlpatterns = [
    path("auth/login/", LoginAPI.as_view()),
    path("auth/logout/", LogoutAPI.as_view()),
    path("auth/change-password/", ChangePasswordAPI.as_view(), name="change-password"),
    path("auth/forgot-password/", ForgotPasswordAPI.as_view(), name="forgot-password"),
    path(
        "auth/reset-password/<uidb64>/<token>/", ResetPasswordAPI.as_view(), name="reset-password"
    ),
    path("auth/me/", CurrentUserAPI.as_view()),
    path("auth/signup/patient/", PatientSignupAPI.as_view()),
    path("auth/signup/doctor/", DoctorSignupAPI.as_view()),
    path("patient/profile/", PatientProfileAPI.as_view()),
    path("patient/family-history/", PatientFamilyHistoryAPI.as_view()),
    path("doctor/profile/", DoctorProfileAPI.as_view()),
    path("patient/dashboard/", PatientDashboardAPI.as_view()),
    path("assessments/<int:assessment_id>/", AssessmentDetailAPI.as_view()),
    path("chat/<int:chat_id>/", ChatDetailAPI.as_view()),
    path("chat/<int:chat_id>/send/", SendMessageAPI.as_view()),
    path("doctor/dashboard/", DoctorDashboardAPI.as_view()),
    path("doctor/linked-patients/", LinkedPatientsAPI.as_view(), name="api_doctor_dashboard"),
    path(
        "doctor/patient/<int:patient_id>/",
        DoctorPatientDetailAPI.as_view(),
        name="api_doctor_patient_detail",
    ),
    path(
        "doctor/assessment/<int:assessment_id>/",
        DoctorAssessmentDetailAPI.as_view(),
        name="api_doctor_assessment_detail",
    ),
    path(
        "patient/live-session/<int:assessment_id>/",
        PatientLiveSessionAPI.as_view(),
        name="patient-session",
    ),
    path(
        "patient/live-session/payment/<int:session_id>/",
        PatientPaymentAPI.as_view(),
        name="patient-payment",
    ),
    path(
        "doctor/live-session/<int:session_id>/",
        DoctorLiveSessionAPI.as_view(),
        name="doctor-session",
    ),
    path("contact/", ContactMessageAPI.as_view(), name="contact-us"),
]
