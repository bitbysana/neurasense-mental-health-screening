export interface AssessmentDetail {
  id: number;
  test: string;
  test_score: number;
  result_level: string;
  ai_summary: string;
  status: string;
  taken_at: string;
  report_pdf?: string;
  chat_id?: number | null;
}
