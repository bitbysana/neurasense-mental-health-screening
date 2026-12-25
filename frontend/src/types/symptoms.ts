export interface ChatbotResponse {
  label: string;
  confidence: string;
  test_key: string | null;
  doctor_reply?: string;
}

export interface TestData {
  id: string;
  title: string;
  discription?: string;
  patient_name?: string;
  questions: string[];
  instructions?: string[];
  references?: string[];
  explaination?: string[];
  options: [string, number][];
}

export interface QuestionResult {
  question: string;
  options: string[];
  selected: string | null;
}

export interface TestResult {
  patient_id: number;
  patient_name: string;
  patient_profile: string | null;
  test_name: string;
  test_title: string;
  score: number;
  severity: string;
  questions?: QuestionResult[];
}
