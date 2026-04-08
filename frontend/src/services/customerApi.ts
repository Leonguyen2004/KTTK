import { API_GATEWAY } from './apiBase';

export interface CustomerDTO {
  id: string;
  name: string;
  dateOfBirth: string | null; // ISO date string yyyy-MM-dd
  gender: string | null;
  cccd: string | null;
  phoneNumber: string | null;
  email: string | null;
  address: string | null;
  bankAccount: string | null;
  bankName: string | null;
  avatarUrl: string | null;
  status: string;
}

export interface UpdateCustomerRequest {
  name?: string;
  dateOfBirth?: string | null; // yyyy-MM-dd
  gender?: string | null;
  cccd?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  address?: string | null;
  bankAccount?: string | null;
  bankName?: string | null;
  status?: string | null;
}

const BASE = `${API_GATEWAY}/customers`;

/** GET /customers?keyword=&status= */
export async function searchCustomers(keyword?: string, status?: string): Promise<CustomerDTO[]> {
  const params = new URLSearchParams();
  if (keyword) params.set('keyword', keyword);
  if (status) params.set('status', status);
  const res = await fetch(`${BASE}?${params.toString()}`);
  if (!res.ok) throw new Error(`Lỗi tìm kiếm khách hàng: ${res.status}`);
  return res.json();
}

/** GET /customers/{id} */
export async function getCustomerById(id: string): Promise<CustomerDTO> {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error(`Không tìm thấy khách hàng: ${res.status}`);
  return res.json();
}

/** PATCH /customers/{id} */
export async function updateCustomer(id: string, body: UpdateCustomerRequest): Promise<CustomerDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Cập nhật thất bại: ${res.status}`);
  return res.json();
}

/** POST /customers/{id}/avatar */
export async function uploadAvatar(id: string, file: File): Promise<CustomerDTO> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${BASE}/${id}/avatar`, { method: 'POST', body: form });
  if (!res.ok) throw new Error(`Upload ảnh thất bại: ${res.status}`);
  return res.json();
}
