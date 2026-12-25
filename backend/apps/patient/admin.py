from django.contrib import admin

from .models import (
    Chat,
    Message,
    Assessment,
    LiveSession,
    ContactMessage,
    PatientProfile,
    AssessmentReport,
    PatientFamilyMember,
    PsychiatristProfile,
)


class PatientFamilyMemberInline(admin.TabularInline):
    model = PatientFamilyMember
    extra = 1


@admin.register(PatientProfile)
class PatientProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "first_name",
        "last_name",
        "gender",
        "phone",
        "city",
        "country",
        "is_active",
    )
    list_filter = ("gender", "blood_group", "city", "country", "is_active")
    search_fields = ("user__username", "first_name", "last_name", "phone", "email")
    ordering = ("-date_registered",)
    inlines = [PatientFamilyMemberInline]


@admin.register(PatientFamilyMember)
class PatientFamilyMemberAdmin(admin.ModelAdmin):
    list_display = ("patient_profile", "relative_name", "living_status", "treatment", "severity")
    list_filter = ("relative_name", "living_status", "treatment", "severity")
    search_fields = ("patient_profile__first_name", "patient_profile__last_name", "relative_name")


@admin.register(PsychiatristProfile)
class PsychiatristProfileAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "first_name",
        "last_name",
        "specialization",
        "years_of_experience",
        "license_number",
        "is_verified",
        "is_active",
    )
    list_filter = ("specialization", "is_verified", "is_active", "years_of_experience")
    search_fields = (
        "user__email",
        "first_name",
        "last_name",
        "license_number",
        "qualification",
        "cnic_number",
    )
    ordering = ("-date_registered",)
    readonly_fields = ("date_registered", "last_updated")
    fieldsets = (
        (
            "User & Basic Info",
            {"fields": ("user", "first_name", "last_name", "gender", "date_of_birth")},
        ),
        (
            "Professional Info",
            {
                "fields": (
                    "specialization",
                    "qualification",
                    "years_of_experience",
                    "license_number",
                )
            },
        ),
        (
            "Consultation",
            {"fields": ("consultation_fee", "available_online", "available_in_person")},
        ),
        ("Contact & Address", {"fields": ("phone", "email", "clinic_address", "city", "country")}),
        (
            "Legal & Verification Documents",
            {
                "fields": (
                    "cnic_number",
                    "cnic_front_image",
                    "cnic_back_image",
                    "medical_license_doc",
                    "degree_certificate",
                    "verification_reference_number",
                )
            },
        ),
        (
            "Profile & Meta",
            {
                "fields": (
                    "profile_picture",
                    "bio",
                    "is_verified",
                    "is_active",
                    "date_registered",
                    "last_updated",
                )
            },
        ),
    )


@admin.register(Assessment)
class AssessmentAdmin(admin.ModelAdmin):
    list_display = (
        "patient",
        "test",
        "test_score",
        "result_level",
        "status",
        "doctor",
        "taken_at",
    )
    list_filter = ("result_level", "status", "taken_at")
    search_fields = (
        "patient__first_name",
        "patient__last_name",
        "test",
        "doctor__first_name",
        "doctor__last_name",
    )
    ordering = ("-taken_at",)
    fieldsets = (("Details", {"fields": ("full_answers",)}),)


@admin.register(AssessmentReport)
class AssessmentReportAdmin(admin.ModelAdmin):
    list_display = ("assessment", "doctor_verified", "generated_at")
    list_filter = ("doctor_verified", "generated_at")
    search_fields = (
        "assessment__patient__first_name",
        "assessment__patient__last_name",
        "assessment__test",
    )
    ordering = ("-generated_at",)


@admin.register(Chat)
class ChatAdmin(admin.ModelAdmin):
    list_display = ("patient", "doctor", "created_at")
    list_filter = ("doctor", "created_at")
    search_fields = (
        "patient__first_name",
        "patient__last_name",
        "doctor__first_name",
        "doctor__last_name",
    )
    ordering = ("-created_at",)


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ("chat", "sender_patient", "short_content", "timestamp")
    list_filter = ("sender_patient", "timestamp")
    search_fields = ("content", "chat__patient__first_name", "chat__patient__last_name")
    ordering = ("timestamp",)

    def short_content(self, obj):
        return obj.content[:50] + ("..." if len(obj.content) > 50 else "")

    short_content.short_description = "Content"


@admin.register(LiveSession)
class LiveSessionAdmin(admin.ModelAdmin):
    list_display = (
        "patient",
        "doctor",
        "patient_requested_time",
        "doctor_confirmed_time",
        "consultation_fee",
        "payment_completed",
        "status",
        "created_at",
    )
    list_filter = ("status", "payment_completed", "created_at", "doctor")
    search_fields = (
        "patient__first_name",
        "patient__last_name",
        "doctor__first_name",
        "doctor__last_name",
    )
    ordering = ("-created_at",)
    date_hierarchy = "created_at"
    raw_id_fields = ("patient", "doctor")
    list_select_related = ("patient", "doctor")
    readonly_fields = ("created_at", "updated_at")
    fieldsets = (
        ("Session Participants", {"fields": ("patient", "doctor")}),
        (
            "Session Timing",
            {"fields": ("patient_requested_time", "doctor_confirmed_time", "duration_minutes")},
        ),
        ("Payment Details", {"fields": ("consultation_fee", "payment_completed", "payment_proof")}),
        ("Meeting", {"fields": ("meeting_link",)}),
        ("Status & Meta", {"fields": ("status", "created_at", "updated_at")}),
    )


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "created_at")
    search_fields = ("name", "email", "msg")
