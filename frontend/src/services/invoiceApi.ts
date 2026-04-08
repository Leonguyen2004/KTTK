import { API_GATEWAY } from './apiBase';

export type InvoiceStatus = 'UNPAID' | 'PAID';

export interface ContractServiceItemInDetailDTO {
    id: string;
    name: string;
    price: number;
    unit: string;
}

export interface InvoiceDetailDTO {
    id: string;
    quantity: number;
    unitPrice: number;
    amount: number;
    cs: ContractServiceItemInDetailDTO | null;
}

export interface InvoiceDTO {
    id: string;
    createdDate?: string;
    month: number;
    year: number;
    status: InvoiceStatus;
    note?: string;
    contractId: string;
    listInvoiceDetail?: InvoiceDetailDTO[];
}

export interface RoomInvoiceStatusDTO {
    id: string | null;
    contractId: string;
    roomName: string;
    month: number;
    year: number;
    status: InvoiceStatus | null;
}

export interface CustomerRevenueDTO {
    customerId: string;
    customerName: string;
    revenue: number;
    invoiceCount: number;
}

const BASE = `${API_GATEWAY}/invoices`;

export const invoiceApi = {
    getRoomStatuses: async (month: number, year: number): Promise<RoomInvoiceStatusDTO[]> => {
        const res = await fetch(`${BASE}/room-statuses?month=${month}&year=${year}`);
        if (!res.ok) throw new Error('Không tải được trạng thái hóa đơn');
        return res.json();
    },

    preview: async (contractId: string, month: number, year: number): Promise<InvoiceDTO> => {
        const q = new URLSearchParams({
            contractId,
            month: String(month),
            year: String(year),
        });
        const res = await fetch(`${BASE}/preview?${q}`);
        if (!res.ok) throw new Error('Không xem trước được hóa đơn');
        return res.json();
    },

    /** Backend tự build chi tiết từ hợp đồng + chỉ số; chỉ cần contractId, month, year, note */
    create: async (body: {
        contractId: string;
        month: number;
        year: number;
        note?: string;
    }): Promise<InvoiceDTO> => {
        const res = await fetch(BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error('Tạo hóa đơn thất bại');
        return res.json();
    },

    getById: async (id: string): Promise<InvoiceDTO> => {
        const res = await fetch(`${BASE}/${encodeURIComponent(id)}`);
        if (!res.ok) throw new Error('Không tải được hóa đơn');
        return res.json();
    },

    updateStatus: async (id: string, status: InvoiceStatus): Promise<InvoiceDTO> => {
        const q = new URLSearchParams({ status });
        const res = await fetch(`${BASE}/${encodeURIComponent(id)}/status?${q.toString()}`, {
            method: 'PUT',
        });
        if (!res.ok) throw new Error('Cập nhật trạng thái hóa đơn thất bại');
        return res.json();
    },

    getPdfBlob: async (id: string): Promise<Blob> => {
        const res = await fetch(`${BASE}/${encodeURIComponent(id)}/pdf`);
        if (!res.ok) throw new Error('Không tải được PDF');
        return res.blob();
    },

    getCustomerRevenue: async (params: {
        period: 'MONTH' | 'QUARTER' | 'YEAR';
        year: number;
        month?: number;
        quarter?: number;
        status?: InvoiceStatus;
    }): Promise<CustomerRevenueDTO[]> => {
        const q = new URLSearchParams({
            period: params.period,
            year: String(params.year),
        });
        if (params.month != null) q.set('month', String(params.month));
        if (params.quarter != null) q.set('quarter', String(params.quarter));
        if (params.status) q.set('status', params.status);
        const res = await fetch(`${BASE}/customer-revenue?${q.toString()}`);
        if (!res.ok) throw new Error('Không tải được thống kê doanh thu khách hàng');
        return res.json();
    },
};
