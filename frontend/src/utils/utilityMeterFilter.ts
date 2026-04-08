import type { ServiceTypeDTO } from '../services/serviceTypeApi';

/** Loại dịch vụ theo chỉ số công tơ — chỉ cần type === METERED. */
export function isMeteredServiceType(st: ServiceTypeDTO | undefined): boolean {
    return st != null && st.type === 'METERED';
}

/** Sắp theo tên (ổn định khi hiển thị nhiều loại METERED). */
export function sortMeteredTypesByName(types: ServiceTypeDTO[]): ServiceTypeDTO[] {
    return [...types].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
}
