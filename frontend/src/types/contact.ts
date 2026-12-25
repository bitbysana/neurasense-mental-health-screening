export interface ContactMessageRequest {
  name: string;
  email: string;
  msg: string;
}

export interface ContactMessageResponse {
  id: number;
  name: string;
  email: string;
  msg: string;
  created_at: string;
}
