import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { utilityApi, type RoomReadingStatusDTO, type ReadingDTO } from '../services/utilityApi';
import { serviceTypeApi, type ServiceTypeDTO } from '../services/serviceTypeApi';
import { isMeteredServiceType, sortMeteredTypesByName } from '../utils/utilityMeterFilter';
import {
    Calendar,
    CheckCircle,
    AlertCircle,
    Upload,
    Save,
    Building,
    Loader2,
    ArrowLeft
} from 'lucide-react';

function prevPeriod(month: number, year: number) {
    return month === 1 ? { month: 12, year: year - 1 } : { month: month - 1, year };
}

export const UtilityReadingPage: React.FC = () => {
    const today = new Date();
    const [month, setMonth] = useState<number>(today.getMonth() + 1);
    const [year, setYear] = useState<number>(today.getFullYear());

    const [rooms, setRooms] = useState<RoomReadingStatusDTO[]>([]);
    const [selectedContractId, setSelectedContractId] = useState<string | null>(null);
    const [readings, setReadings] = useState<ReadingDTO[]>([]);
    const [serviceTypes, setServiceTypes] = useState<ServiceTypeDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [readingsLoading, setReadingsLoading] = useState<boolean>(false);
    const [saving, setSaving] = useState<boolean>(false);
    const [uploadingState, setUploadingState] = useState<{ [key: string]: boolean }>({});

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const list = await serviceTypeApi.getAll();
                if (!cancelled) setServiceTypes(list);
            } catch (e) {
                console.error(e);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const fetchRoomStatuses = useCallback(async () => {
        setLoading(true);
        try {
            const data = await utilityApi.getRoomStatuses(month, year);
            setRooms(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [month, year]);

    useEffect(() => {
        fetchRoomStatuses();
    }, [fetchRoomStatuses]);

    const buildMergedReadings = useCallback(
        async (contractId: string) => {
            const prev = prevPeriod(month, year);
            const [currentReadings, prevReadings] = await Promise.all([
                utilityApi.getReadings(contractId, month, year),
                utilityApi.getReadings(contractId, prev.month, prev.year),
            ]);

            const utilityTypes = sortMeteredTypesByName(serviceTypes.filter((st) => isMeteredServiceType(st)));

            if (utilityTypes.length === 0) {
                setReadings([]);
                return;
            }

            const byType = new Map(currentReadings.map((r) => [r.serviceTypeId, r]));
            const prevByType = new Map(prevReadings.map((r) => [r.serviceTypeId, r]));

            const merged: ReadingDTO[] = utilityTypes.map((st) => {
                const typeId = st.id;
                const existing = byType.get(typeId);
                if (existing) return { ...existing };

                const isFixed = st?.type === 'FIXED';
                const prevR = prevByType.get(typeId);
                const oldIdx = prevR?.newIndex ?? 0;

                return {
                    contractId,
                    serviceTypeId: typeId,
                    month,
                    year,
                    oldIndex: oldIdx,
                    newIndex: isFixed ? (oldIdx > 0 ? oldIdx + 1 : 1) : 0,
                };
            });

            setReadings(merged);
        },
        [month, year, serviceTypes],
    );

    useEffect(() => {
        if (!selectedContractId) {
            setReadings([]);
            return;
        }
        let cancelled = false;
        setReadingsLoading(true);
        buildMergedReadings(selectedContractId)
            .catch((e) => console.error(e))
            .finally(() => {
                if (!cancelled) setReadingsLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [selectedContractId, month, year, buildMergedReadings]);

    const handleReadingChange = (serviceTypeId: string, field: keyof ReadingDTO, value: unknown) => {
        setReadings((prev) =>
            prev.map((r) => (r.serviceTypeId === serviceTypeId ? { ...r, [field]: value } : r)),
        );
    };

    const handleImageUpload = async (reading: ReadingDTO, file: File) => {
        const uploadKey = reading.serviceTypeId;
        setUploadingState((prev) => ({ ...prev, [uploadKey]: true }));
        try {
            const imageUrl = await utilityApi.uploadImage(reading.id || reading.serviceTypeId, file);
            handleReadingChange(reading.serviceTypeId, 'imageProofUrl', imageUrl);
        } catch (error) {
            console.error('Upload failed', error);
            alert('Lỗi tải ảnh lên');
        } finally {
            setUploadingState((prev) => ({ ...prev, [uploadKey]: false }));
        }
    };

    const handleSave = async () => {
        if (!readings || readings.length === 0) return;
        setSaving(true);
        try {
            await utilityApi.saveReadings(readings);
            alert('Lưu chỉ số thành công!');
            await fetchRoomStatuses();
            if (selectedContractId) await buildMergedReadings(selectedContractId);
        } catch (error) {
            console.error(error);
            alert('Lỗi khi lưu chỉ số');
        } finally {
            setSaving(false);
        }
    };

    const selectedRoomReading = selectedContractId
        ? rooms.find((r) => r.contractId === selectedContractId)
        : undefined;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-800">
            <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                        <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors mr-1">
                            <ArrowLeft size={20} className="text-gray-600" />
                        </Link>
                        <div className="bg-blue-600 p-2 rounded-lg text-white">
                            <Building size={24} />
                        </div>
                        <h1 className="text-xl font-bold text-gray-900">Quản lý Điện Nước</h1>
                    </div>

                    <div className="flex items-center gap-4 bg-gray-100 p-2 rounded-xl">
                        <Calendar size={20} className="text-gray-500" />
                        <select
                            value={month}
                            onChange={(e) => setMonth(Number(e.target.value))}
                            className="bg-transparent border-none font-medium text-gray-700 outline-none cursor-pointer"
                        >
                            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                                <option key={m} value={m}>Tháng {m}</option>
                            ))}
                        </select>
                        <span className="text-gray-300">|</span>
                        <select
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                            className="bg-transparent border-none font-medium text-gray-700 outline-none cursor-pointer"
                        >
                            {[year - 1, year, year + 1].map((y) => (
                                <option key={y} value={y}>Năm {y}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
                <div className="w-full lg:w-1/3 flex flex-col gap-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-2">Hợp đồng theo kỳ</h2>
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex-1 flex flex-col">
                        {loading ? (
                            <div className="p-8 flex justify-center items-center h-full">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                            </div>
                        ) : rooms.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">Không có hợp đồng đang hiệu lực.</div>
                        ) : (
                            <div className="overflow-y-auto max-h-[calc(100vh-250px)]">
                                {rooms.map((room) => {
                                    return (
                                        <button
                                            key={room.contractId}
                                            onClick={() => setSelectedContractId(room.contractId)}
                                            className={`w-full text-left p-4 flex items-center justify-between border-b border-gray-50 transition-colors last:border-0
                                            ${
                                                selectedContractId === room.contractId
                                                    ? 'bg-blue-50/50 border-l-4 border-l-blue-600'
                                                    : 'hover:bg-gray-50 border-l-4 border-l-transparent'
                                            }`}
                                        >
                                            <div className="min-w-0 pr-2">
                                                <p className="font-medium text-gray-900 truncate">
                                                    {room.roomName || 'Phòng chưa đặt tên'}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider truncate">
                                                    HĐ: {room.contractId.substring(0, 8)}…
                                                </p>
                                            </div>
                                            <div className="shrink-0">
                                                {room.complete ? (
                                                    <CheckCircle size={20} className="text-green-500" />
                                                ) : (
                                                    <AlertCircle size={20} className="text-amber-400" />
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                <div className="w-full lg:w-2/3 flex flex-col gap-6">
                    {!selectedContractId ? (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex-1 flex flex-col items-center justify-center p-12 text-center text-gray-500">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                <Building size={32} className="text-gray-300" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa chọn phòng</h3>
                            <p className="max-w-xs">
                                Chọn một hợp đồng bên trái để nhập chỉ số sinh hoạt.
                            </p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                            <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-6 flex-wrap gap-4">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">
                                        {rooms.find((r) => r.contractId === selectedContractId)?.roomName}
                                    </h2>
                                    <p className="text-gray-500 mt-1">
                                        Kỳ: Tháng {month}/{year}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2 justify-end">
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${
                                            selectedRoomReading?.complete
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-amber-100 text-amber-700'
                                        }`}
                                    >
                                        {selectedRoomReading?.complete ? (
                                            <><CheckCircle size={16} /> Đã đủ chỉ số</>
                                        ) : (
                                            <><AlertCircle size={16} /> Thiếu chỉ số</>
                                        )}
                                    </span>
                                </div>
                            </div>

                            {readingsLoading ? (
                                <div className="text-center py-12 text-gray-500 flex items-center justify-center gap-2">
                                    <Loader2 className="animate-spin" size={20} />
                                    Đang tải chỉ số…
                                </div>
                            ) : readings.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    Chưa có loại dịch vụ METERED nào trong danh mục hệ thống.
                                </div>
                            ) : (
                                <div className="space-y-8">
                                    {readings.map((reading) => {
                                        const st = serviceTypes.find((s) => s.id === reading.serviceTypeId);
                                        const isMetered = st?.type === 'METERED';
                                        const serviceName = st?.name ?? `Dịch vụ (${reading.serviceTypeId.slice(0, 6)}…)`;
                                        const unit = st?.unit || '';

                                        return (
                                            <div key={reading.serviceTypeId} className="bg-gray-50 p-6 rounded-xl border border-gray-100 relative overflow-hidden group hover:border-blue-100 transition-colors">
                                                <h3 className="text-lg font-bold text-gray-800 mb-1 flex flex-wrap items-center gap-2">
                                                    {serviceName}
                                                    <span className="text-xs font-normal text-gray-400 bg-white px-2 py-1 rounded shadow-sm border border-gray-100">
                                                        {isMetered ? 'Theo chỉ số' : 'Cố định'}
                                                    </span>
                                                </h3>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                                                    <div className="space-y-4">
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-500 mb-1">
                                                                Chỉ số đầu kỳ ({unit})
                                                            </label>
                                                            <input
                                                                type="number"
                                                                value={reading.oldIndex}
                                                                disabled={!isMetered}
                                                                onChange={(e) => handleReadingChange(reading.serviceTypeId, 'oldIndex', Number(e.target.value))}
                                                                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-gray-700 font-medium disabled:opacity-70 disabled:cursor-not-allowed"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                                Chỉ số cuối kỳ ({unit})
                                                            </label>
                                                            <input
                                                                type="number"
                                                                value={reading.newIndex || ''}
                                                                onChange={(e) => handleReadingChange(reading.serviceTypeId, 'newIndex', Number(e.target.value))}
                                                                disabled={!isMetered}
                                                                className="w-full bg-white border border-blue-200 rounded-lg px-4 py-2.5 text-blue-900 font-bold focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:opacity-70"
                                                                placeholder={isMetered ? 'Nhập số mới…' : '—'}
                                                            />
                                                        </div>
                                                        {isMetered && reading.newIndex > reading.oldIndex && (
                                                            <div className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-2 rounded-lg inline-block">
                                                                Sử dụng: {(reading.newIndex - reading.oldIndex).toLocaleString()} {unit}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex flex-col h-full">
                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Ảnh minh chứng</label>
                                                        <div className="flex-1 border-2 border-dashed border-gray-200 rounded-xl bg-white relative hover:bg-gray-50 transition-colors overflow-hidden flex items-center justify-center min-h-[140px]">
                                                            {reading.imageProofUrl ? (
                                                                <div className="relative w-full h-full min-h-[140px]">
                                                                    <img src={reading.imageProofUrl} alt="Minh chứng" className="w-full h-full object-cover" />
                                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                                        <label className="cursor-pointer bg-white text-gray-900 px-4 py-2 rounded-lg text-sm font-medium shadow-lg hover:bg-gray-100">
                                                                            Đổi ảnh
                                                                            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageUpload(reading, e.target.files[0])} />
                                                                        </label>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <label className="cursor-pointer flex flex-col items-center justify-center w-full h-full min-h-[140px] text-gray-400 p-4 text-center">
                                                                    {uploadingState[reading.serviceTypeId] ? (
                                                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mb-2" />
                                                                    ) : (
                                                                        <Upload size={24} className="mb-2 text-gray-300" />
                                                                    )}
                                                                    <span className="text-sm font-medium">
                                                                        {uploadingState[reading.serviceTypeId] ? 'Đang tải…' : 'Tải ảnh lên'}
                                                                    </span>
                                                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageUpload(reading, e.target.files[0])} />
                                                                </label>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {readings.length > 0 && (
                                <div className="mt-8 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={handleSave}
                                        disabled={saving}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium tracking-wide shadow-sm shadow-blue-200 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
                                    >
                                        {saving ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" /> : <Save size={20} />}
                                        {saving ? 'Đang lưu…' : 'Lưu chỉ số'}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};
