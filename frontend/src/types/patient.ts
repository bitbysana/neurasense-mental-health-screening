export interface PatientProfile {
  first_name: string;
  last_name: string;
  phone: string;
  city: string;
  blood_group: string;
  date_of_birth: string;
  profile_picture?: string;
  email: string;
  country: string;
  address: string;
  gender: string;
  id: string;
}

export interface Assessment {
  id: number;
  test: string;
  test_score: number;
  result_level: string;
  ai_summary: string;
  status: string;
  taken_at: string;
  chat_id?: number | null;
  report_pdf?: string | null;
  doctor?: {
    id: number;
    first_name: string;
    last_name: string;
  } | null;
}

export interface PatientDashboardResponse {
  profile: PatientProfile;
  assessments: Assessment[];
}

export interface PatientFamilyMember {
  id?: number;
  relative_name: string;
  relative_name_display?: string;
  living_status: string;
  living_status_display?: string;
  conditions: string[];
  treatment: string;
  treatment_display?: string;
  severity: string;
  severity_display?: string;
  notes?: string;
}

export interface PatientFamilyHistoryForm {
  first_name?: string;
  last_name?: string;
  gender?: string;
  date_of_birth?: string;
  blood_group?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;

  marital_status?: string;
  ethnicity?: string;
  religion?: string;
  chief_complaint?: string;

  living_with?: string[];
  number_of_siblings?: number;
  parents_alive?: string;
  parents_relationship?: string;
  family_relationship_quality?: number | null;
  family_conflict_level?: string;
  significant_family_events?: string;

  family_members?: PatientFamilyMember[];

  substance_types?: string[];
  substance_detail?: string;
  suicide_history?: string;
  selfharm_history?: string;
  suicide_detail?: string;

  medical_conditions?: string[];
  intellectual_disability_history?: string;
  autism_traits_history?: string;
  mental_health_stigma?: string;
  help_seeking_attitude?: string;
  adverse_childhood_events?: string[];
}
