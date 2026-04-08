import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { utilityApi, type RoomReadingStatusDTO } from '../services/utilityApi';
import {
    invoiceApi,
    type InvoiceDTO,
    type RoomInvoiceStatusDTO,
} from '../services/invoiceApi';
import {
    Calendar,
    CheckCircle,
    AlertCircle,
    Receipt,
    FileText,
    Download,
    Loader2,
    ArrowLeft
} from 'lucide-react';

export const CreateInvoicePage: React.FC = () => {
    const today = new Date();
    const [month, setMonth] = useState<number>(today.getMonth() + 1);
    const [year, setYear] = useState<number>(today.getFullYear());

    const [rooms, setRooms] = useState<RoomReadingStatusDTO[]>([]);
    const [invoiceRoomRows, setInvoiceRoomRows] = useState<RoomInvoiceStatusDTO[]>([]);
    const [selectedContractId, setSelectedContractId] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const [previewInvoice, setPreviewInvoice] = useState<InvoiceDTO | null>(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [invoiceNote, setInvoiceNote] = useState('');
    const [creatingInvoice, setCreatingInvoice] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [invoiceError, setInvoiceError] = useState<string | null>(null);
    const [lastCreatedInvoiceId, setLastCreatedInvoiceId] = useState<string | null>(null);

    const fetchRoomStatuses = useCallback(async () => {
        setLoading(true);
        try {
            const [data, inv] = await Promise.all([
                utilityApi.getRoomStatuses(month, year),
                invoiceApi.getRoomStatuses(month, year),
            ]);
            setRooms(data);
            setInvoiceRoomRows(inv);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [month, year]);

    useEffect(() => {
        fetchRoomStatuses();
    }, [fetchRoomStatuses]);

    useEffect(() => {
        setPreviewInvoice(null);
        setInvoiceError(null);
        setLastCreatedInvoiceId(null);
        setInvoiceNote('');
    }, [selectedContractId, month, year]);

    const handlePreviewInvoice = async () => {
        if (!selectedContractId) return;
        setPreviewLoading(true);
        setInvoiceError(null);
        try {
            const inv = await invoiceApi.preview(selectedContractId, month, year);
            setPreviewInvoice(inv);
        } catch (e) {
            setInvoiceError(e instanceof Error ? e.message : 'Không xem trước được');
            setPreviewInvoice(null);
        } finally {
            setPreviewLoading(false);
        }
    };

    const handleCreateInvoice = async () => {
        if (!selectedContractId) return;
        setCreatingInvoice(true);
        setInvoiceError(null);
        try {
            const created = await invoiceApi.create({
                contractId: selectedContractId,
                month,
                year,
                note: invoiceNote.trim() || undefined,
            });
            setLastCreatedInvoiceId(created.id);
            setPreviewInvoice(created);
            await fetchRoomStatuses();
            alert(`Đã tạo hóa đơn mã: ${created.id}`);
        } catch (e) {
            setInvoiceError(e instanceof Error ? e.message : 'Tạo hóa đơn thất bại');
        } finally {
            setCreatingInvoice(false);
        }
    };

    const handleDownloadPdf = async (invoiceId: string) => {
        try {
            const blob = await invoiceApi.getPdfBlob(invoiceId);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `invoice-${invoiceId}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (e) {
            alert(e instanceof Error ? e.message : 'Không tải PDF');
        }
    };

    const handleMarkPaid = async () => {
        if (!selectedContractId) return;
        const current = invoiceRoomRows.find((r) => r.contractId === selectedContractId);
        if (!current?.id) return;
        if (current.status === 'PAID') return;

        const ok = window.confirm('Xác nhận cập nhật trạng thái hoá đơn sang "Đã thanh toán"?');
        if (!ok) return;

        setUpdatingStatus(true);
        setInvoiceError(null);
        try {
            const updated = await invoiceApi.updateStatus(current.id, 'PAID');
            setPreviewInvoice((prev) => {
                if (!prev) return prev;
                if (prev.id !== updated.id) return prev;
                return updated;
            });
            await fetchRoomStatuses();
            alert('Đã cập nhật trạng thái hoá đơn: PAID');
        } catch (e) {
            setInvoiceError(e instanceof Error ? e.message : 'Cập nhật trạng thái thất bại');
        } finally {
            setUpdatingStatus(false);
        }
    };

    const selectedInvoiceStatus = selectedContractId
        ? invoiceRoomRows.find((r) => r.contractId === selectedContractId)?.status
        : undefined;

    const selectedRoomReading = selectedContractId
        ? rooms.find((r) => r.contractId === selectedContractId)
        : undefined;

    const previewTotal =
        previewInvoice?.listInvoiceDetail?.reduce((sum, d) => sum + d.amount, 0) ?? 0;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-800">
            <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                        <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors mr-1">
                            <ArrowLeft size={20} className="text-gray-600" />
                        </Link>
                        <div className="bg-violet-600 p-2 rounded-lg text-white">
                            <Receipt size={24} />
                        </div>
                        <h1 className="text-xl font-bold text-gray-900">Quản lý Hoá đơn</h1>
                    </div>

                    <div className="flex items-center gap-4 bg-gray-100 p-2 rounded-xl">
                        <Calendar size={20} className="text-gray-500" />
                        <select
                            value={month}
                            onChange={(e) => setMonth(Number(e.target.value))}
                            className="bg-transparent border-none font-medium text-gray-700 outline-none cursor-pointer"
                        >
                            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                                <option key={m} value={m}>Tháng {m}
                                </option>
                            ))}
                        </select>
                        <span className="text-gray-300">|</span>
                        <select
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                            className="bg-transparent border-none font-medium text-gray-700 outline-none cursor-pointer"
                        >
                            {[year - 1, year, year + 1].map((y) => (
                                <option key={y} value={y}>Năm {y}
                                </option>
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
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600" />
                            </div>
                        ) : rooms.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">Không có hợp đồng đang hiệu lực.</div>
                        ) : (
                            <div className="overflow-y-auto max-h-[calc(100vh-250px)]">
                                {rooms.map((room) => {
                                    const inv = invoiceRoomRows.find((i) => i.contractId === room.contractId);
                                    return (
                                        <button
                                            key={room.contractId}
                                            onClick={() => setSelectedContractId(room.contractId)}
                                            className={`w-full text-left p-4 flex items-center justify-between border-b border-gray-50 transition-colors last:border-0
                                            ${
                                                selectedContractId === room.contractId
                                                    ? 'bg-violet-50/50 border-l-4 border-l-violet-600'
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
                                                <div className="flex flex-wrap gap-1.5 mt-2">
                                                    {inv?.status ? (
                                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-violet-100 text-violet-800'}`}>
                                                            HĐ: {inv.status === 'PAID' ? 'Đã TT' : 'Chưa TT'}
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                                                            Chưa có HĐ
                                                        </span>
                                                    )}
                                                </div>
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
                                <Receipt size={32} className="text-gray-300" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa chọn phòng</h3>
                            <p className="max-w-xs">
                                Chọn một hợp đồng bên trái để xem trước và tạo hóa đơn thanh toán.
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
                                            <>
                                                <CheckCircle size={16} /> Đã đủ chỉ số
                                            </>
                                        ) : (
                                            <>
                                                <AlertCircle size={16} /> Thiếu chỉ số
                                            </>
                                        )}
                                    </span>
                                    {selectedInvoiceStatus != null && (
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${selectedInvoiceStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-violet-100 text-violet-800'}`}>
                                            <Receipt size={16} />
                                            Hóa đơn: {selectedInvoiceStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-2 mb-4">
                                <FileText className="text-violet-600" size={22} />
                                <h3 className="text-lg font-bold text-gray-900">Hóa đơn tháng</h3>
                            </div>
                            <p className="text-sm text-gray-500 mb-6">
                                Xem trước theo đơn giá hợp đồng và chỉ số đã lưu. Sau khi tạo thành công, bạn có thể tải file PDF bản mềm.
                            </p>

                            <div className="flex flex-wrap gap-3 mb-4">
                                <button
                                    type="button"
                                    onClick={handlePreviewInvoice}
                                    disabled={previewLoading}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 disabled:opacity-60 transition-colors shadow-sm"
                                >
                                    {previewLoading ? (
                                        <Loader2 className="animate-spin" size={18} />
                                    ) : (
                                        <FileText size={18} />
                                    )}
                                    Xem trước hóa đơn
                                </button>
                                {(lastCreatedInvoiceId || selectedInvoiceStatus != null) && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const idToDownload = lastCreatedInvoiceId || invoiceRoomRows.find(r => r.contractId === selectedContractId)?.id;
                                            if (idToDownload) handleDownloadPdf(idToDownload);
                                        }}
                                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-gray-200 bg-white font-medium hover:bg-gray-50 text-gray-700 transition-colors"
                                    >
                                        <Download size={18} />
                                        Tải PDF
                                    </button>
                                )}
                                {selectedInvoiceStatus === 'UNPAID' && (
                                    <button
                                        type="button"
                                        onClick={handleMarkPaid}
                                        disabled={updatingStatus}
                                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 disabled:opacity-60 transition-colors shadow-sm"
                                        title="Cập nhật trạng thái hoá đơn sang PAID"
                                    >
                                        {updatingStatus ? (
                                            <Loader2 className="animate-spin" size={18} />
                                        ) : (
                                            <CheckCircle size={18} />
                                        )}
                                        Đánh dấu đã thanh toán
                                    </button>
                                )}
                            </div>

                            {selectedInvoiceStatus == null && (
                                <div className="mb-6 mt-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Ghi chú thêm (hiển thị trên HĐ)</label>
                                    <input
                                        type="text"
                                        value={invoiceNote}
                                        onChange={(e) => setInvoiceNote(e.target.value)}
                                        className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                                        placeholder="Ví dụ: Đã cộng bù tiền cũ..."
                                    />
                                </div>
                            )}

                            {invoiceError && (
                                <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-3 flex items-center gap-2">
                                    <AlertCircle size={18} />
                                    {invoiceError}
                                </div>
                            )}

                            {previewInvoice && previewInvoice.listInvoiceDetail && (
                                <div className="overflow-x-auto border border-gray-200 rounded-xl shadow-sm mb-6 bg-white">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50 text-left border-b border-gray-200">
                                            <tr>
                                                <th className="p-4 font-semibold text-gray-700 whitespace-nowrap">Tên dịch vụ</th>
                                                <th className="p-4 font-semibold text-gray-700">Số lượng</th>
                                                <th className="p-4 font-semibold text-gray-700 whitespace-nowrap">Đơn giá</th>
                                                <th className="p-4 font-semibold text-gray-700 whitespace-nowrap">Thành tiền</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {previewInvoice.listInvoiceDetail.map((row) => (
                                                <tr key={row.id} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="p-4 text-gray-900">{row.cs?.name ?? '—'}</td>
                                                    <td className="p-4 text-gray-600">{row.quantity}</td>
                                                    <td className="p-4 text-gray-600 whitespace-nowrap">{row.unitPrice?.toLocaleString('vi-VN')} đ</td>
                                                    <td className="p-4 font-medium text-gray-900 whitespace-nowrap">
                                                        {row.amount?.toLocaleString('vi-VN')} đ
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot>
                                            <tr className="bg-gray-50 font-bold border-t border-gray-200">
                                                <td colSpan={3} className="p-4 text-right text-gray-900">
                                                    Tổng cộng:
                                                </td>
                                                <td className="p-4 text-violet-700 text-base whitespace-nowrap">
                                                    {previewTotal.toLocaleString('vi-VN')} đ
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}

                            <div className="mt-6 flex flex-wrap gap-3 items-center pt-6 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={handleCreateInvoice}
                                    disabled={creatingInvoice || selectedInvoiceStatus != null || !previewInvoice || lastCreatedInvoiceId != null}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm shadow-emerald-200"
                                >
                                    {creatingInvoice ? (
                                        <Loader2 className="animate-spin" size={18} />
                                    ) : (
                                        <Receipt size={18} />
                                    )}
                                    Phát hành Hóa đơn (Lưu File)
                                </button>
                                {selectedInvoiceStatus != null && (
                                    <span className="text-sm text-gray-500 flex items-center gap-1.5">
                                        <CheckCircle size={16} className="text-emerald-500"/>
                                        Hóa đơn kỳ này đã được phát hành.
                                    </span>
                                )}
                                {!previewInvoice && selectedInvoiceStatus == null && (
                                    <span className="text-sm text-gray-500">
                                        Vui lòng xem trước hóa đơn để kiểm tra trước khi phát hành.
                                    </span>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};
