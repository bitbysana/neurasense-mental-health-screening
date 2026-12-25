export interface PatientProfileForm {
  first_name: string;
  last_name: string;
  gender: string;
  date_of_birth: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  country: string;
  blood_group: string;
  profile_picture?: File;
}

export interface DoctorProfileForm {
  first_name: string;
  last_name: string;
  gender: string;
  date_of_birth: string;
  phone: string;
  email: string;
  city: string;
  country: string;
  specialization: string;
  qualification: string;
  years_of_experience: number;
  license_number: string;
  consultation_fee: number;
  available_online: boolean;
  available_in_person: boolean;
  clinic_address: string;
  bio: string;
  profile_picture?: File | string;
  cnic_number?: string;
  cnic_front_image?: File | string;
  cnic_back_image?: File | string;
  medical_license_doc?: File | string;
  degree_certificate?: File | string;
  verification_reference_number?: string;
}
