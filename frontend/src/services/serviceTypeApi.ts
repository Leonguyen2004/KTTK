import { API_GATEWAY } from './apiBase';

export type ServiceItemType = 'FIXED' | 'METERED';

export interface ServiceTypeDTO {
    id: string;
    name: string;
    basePrice: number;
    unit: string;
    type: ServiceItemType;
}

const BASE = `${API_GATEWAY}/service-types`;

export const serviceTypeApi = {
    getAll: async (): Promise<ServiceTypeDTO[]> => {
        const res = await fetch(BASE);
        if (!res.ok) throw new Error('Không tải được loại dịch vụ');
        return res.json();
    },
};
