from rest_framework import serializers
from django.contrib.auth import get_user_model

from ...models import PatientProfile, AssessmentReport, PatientFamilyMember
from constants import (
    ACE_CHOICES,
    LIVING_WITH_CHOICES,
    SUBSTANCE_TYPE_CHOICES,
    MEDICAL_CONDITION_CHOICES,
)

User = get_user_model()


class PatientProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = PatientProfile
        fields = [
            "id",
            "first_name",
            "last_name",
            "gender",
            "date_of_birth",
            "phone",
            "email",
            "address",
            "city",
            "country",
            "blood_group",
            "profile_picture",
        ]


class AssessmentReportSerializer(serializers.ModelSerializer):
    report_pdf = serializers.SerializerMethodField()

    class Meta:
        model = AssessmentReport
        fields = ["id", "report_pdf", "assessment"]

    def get_report_pdf(self, obj):
        request = self.context.get("request")
        if obj.report_pdf:
            return request.build_absolute_uri(obj.report_pdf.url)
        return None


class PatientFamilyMemberSerializer(serializers.ModelSerializer):
    relative_name_display = serializers.CharField(
        source="get_relative_name_display", read_only=True
    )
    living_status_display = serializers.CharField(
        source="get_living_status_display", read_only=True
    )
    treatment_display = serializers.CharField(source="get_treatment_display", read_only=True)
    severity_display = serializers.CharField(source="get_severity_display", read_only=True)

    class Meta:
        model = PatientFamilyMember
        fields = [
            "id",
            "relative_name",
            "relative_name_display",
            "living_status",
            "living_status_display",
            "conditions",
            "treatment",
            "treatment_display",
            "severity",
            "severity_display",
            "notes",
        ]


class PatientFamilyHistorySerializer(serializers.ModelSerializer):

    family_members = PatientFamilyMemberSerializer(many=True, required=False)

    parents_alive_display = serializers.CharField(
        source="get_parents_alive_display", read_only=True
    )
    parents_relationship_display = serializers.CharField(
        source="get_parents_relationship_display", read_only=True
    )
    family_conflict_level_display = serializers.CharField(
        source="get_family_conflict_level_display", read_only=True
    )
    suicide_history_display = serializers.CharField(
        source="get_suicide_history_display", read_only=True
    )
    selfharm_history_display = serializers.CharField(
        source="get_selfharm_history_display", read_only=True
    )
    intellectual_disability_history_display = serializers.CharField(
        source="get_intellectual_disability_history_display", read_only=True
    )
    autism_traits_history_display = serializers.CharField(
        source="get_autism_traits_history_display", read_only=True
    )
    mental_health_stigma_display = serializers.CharField(
        source="get_mental_health_stigma_display", read_only=True
    )
    help_seeking_attitude_display = serializers.CharField(
        source="get_help_seeking_attitude_display", read_only=True
    )

    living_with_display = serializers.SerializerMethodField()
    substance_types_display = serializers.SerializerMethodField()
    medical_conditions_display = serializers.SerializerMethodField()
    adverse_childhood_events_display = serializers.SerializerMethodField()

    class Meta:
        model = PatientProfile
        fields = [
            "id",
            "first_name",
            "last_name",
            "gender",
            "date_of_birth",
            "blood_group",
            "phone",
            "email",
            "address",
            "city",
            "country",
            "marital_status",
            "ethnicity",
            "religion",
            "chief_complaint",
            "living_with",
            "living_with_display",
            "number_of_siblings",
            "parents_alive",
            "parents_alive_display",
            "parents_relationship",
            "parents_relationship_display",
            "family_relationship_quality",
            "family_conflict_level",
            "family_conflict_level_display",
            "significant_family_events",
            "family_members",
            "substance_types",
            "substance_types_display",
            "substance_detail",
            "suicide_history",
            "suicide_history_display",
            "selfharm_history",
            "selfharm_history_display",
            "suicide_detail",
            "medical_conditions",
            "medical_conditions_display",
            "intellectual_disability_history",
            "intellectual_disability_history_display",
            "autism_traits_history",
            "autism_traits_history_display",
            "mental_health_stigma",
            "mental_health_stigma_display",
            "help_seeking_attitude",
            "help_seeking_attitude_display",
            "adverse_childhood_events",
            "adverse_childhood_events_display",
            "date_registered",
            "last_updated",
            "is_active",
        ]

    def get_living_with_display(self, obj):
        if not obj.living_with:
            return []
        living_map = dict(LIVING_WITH_CHOICES)
        return [living_map.get(item, item) for item in obj.living_with if item in living_map]

    def get_substance_types_display(self, obj):
        if not obj.substance_types:
            return []
        substance_map = dict(SUBSTANCE_TYPE_CHOICES)
        return [
            substance_map.get(item, item) for item in obj.substance_types if item in substance_map
        ]

    def get_medical_conditions_display(self, obj):
        if not obj.medical_conditions:
            return []
        medical_map = dict(MEDICAL_CONDITION_CHOICES)
        return [
            medical_map.get(item, item) for item in obj.medical_conditions if item in medical_map
        ]

    def get_adverse_childhood_events_display(self, obj):
        if not obj.adverse_childhood_events:
            return []
        ace_map = dict(ACE_CHOICES)
        return [ace_map.get(item, item) for item in obj.adverse_childhood_events if item in ace_map]

    def create(self, validated_data):
        family_members_data = validated_data.pop("family_members", [])
        patient_profile = PatientProfile.objects.create(**validated_data)

        for member_data in family_members_data:
            PatientFamilyMember.objects.create(patient_profile=patient_profile, **member_data)

        return patient_profile

    def update(self, instance, validated_data):
        family_members_data = validated_data.pop("family_members", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if family_members_data is not None:
            instance.family_members.all().delete()
            for member_data in family_members_data:
                PatientFamilyMember.objects.create(patient_profile=instance, **member_data)

        return instance
