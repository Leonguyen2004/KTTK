import { API_GATEWAY } from './apiBase';

/** Khớp RoomContractService — GET /contracts/{contractId}/items */
export interface ContractServiceItemDTO {
    id: string;
    unitPrice: number;
    quantity?: number;
    effectiveFrom?: string;
    contractId?: string;
    serviceTypeId?: string;
}

const BASE = `${API_GATEWAY}/contracts`;

export const contractApi = {
    getContractItems: async (contractId: string): Promise<ContractServiceItemDTO[]> => {
        const res = await fetch(`${BASE}/${encodeURIComponent(contractId)}/items`);
        if (!res.ok) throw new Error('Không tải được dịch vụ hợp đồng');
        return res.json();
    },
};
