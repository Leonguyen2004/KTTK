import { API_GATEWAY } from './apiBase';

export interface ReadingDTO {
    id?: string;
    contractId: string;
    /** ID loại dịch vụ (service_type) — cột DB utility_reading.service_type_id. */
    serviceTypeId: string;
    month: number;
    year: number;
    oldIndex: number;
    newIndex: number;
    imageProofUrl?: string;
}

export interface RoomReadingStatusDTO {
    contractId: string;
    roomName: string;
    complete: boolean;
}

const BASE_URL = `${API_GATEWAY}/readings`;

export const utilityApi = {
    getRoomStatuses: async (month: number, year: number): Promise<RoomReadingStatusDTO[]> => {
        const res = await fetch(`${BASE_URL}/statuses?month=${month}&year=${year}`);
        if (!res.ok) throw new Error('Failed to fetch room statuses');
        return res.json();
    },

    getReadings: async (contractId: string, month: number, year: number): Promise<ReadingDTO[]> => {
        const res = await fetch(`${BASE_URL}?contractId=${contractId}&month=${month}&year=${year}`);
        if (!res.ok) throw new Error('Failed to fetch readings');
        return res.json();
    },

    saveReadings: async (readings: ReadingDTO[]): Promise<ReadingDTO[]> => {
        const res = await fetch(BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(readings),
        });
        if (!res.ok) throw new Error('Failed to save readings');
        return res.json();
    },

    uploadImage: async (serviceTypeId: string, file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch(`${BASE_URL}/upload?serviceTypeId=${encodeURIComponent(serviceTypeId)}`, {
            method: 'POST',
            body: formData,
        });
        if (!res.ok) throw new Error('Failed to upload image');
        return res.text();
    },

    isComplete: async (contractId: string, month: number, year: number): Promise<boolean> => {
        const res = await fetch(`${BASE_URL}/complete?contractId=${contractId}&month=${month}&year=${year}`);
        if (!res.ok) throw new Error('Failed to check completion status');
        return res.json();
    }
};
