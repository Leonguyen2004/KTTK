import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BarChart3, Calendar, Loader2, AlertCircle, Receipt } from 'lucide-react';
import { invoiceApi, type CustomerRevenueDTO, type InvoiceStatus } from '../services/invoiceApi';

type Period = 'MONTH' | 'QUARTER' | 'YEAR';

function formatVnd(amount: number) {
  return `${Math.round(amount).toLocaleString('vi-VN')} đ`;
}

function quarterLabel(q: number) {
  return `Quý ${q}`;
}

export const CustomerRevenueStatsPage: React.FC = () => {
  const today = new Date();
  const [period, setPeriod] = useState<Period>('MONTH');
  const [month, setMonth] = useState<number>(today.getMonth() + 1);
  const [quarter, setQuarter] = useState<number>(Math.floor(today.getMonth() / 3) + 1);
  const [year, setYear] = useState<number>(today.getFullYear());
  const [status, setStatus] = useState<InvoiceStatus>('PAID');

  const [rows, setRows] = useState<CustomerRevenueDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const title = useMemo(() => {
    if (period === 'YEAR') return `Năm ${year}`;
    if (period === 'QUARTER') return `${quarterLabel(quarter)}/${year}`;
    return `Tháng ${month}/${year}`;
  }, [period, month, quarter, year]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await invoiceApi.getCustomerRevenue({
        period,
        year,
        month: period === 'MONTH' ? month : undefined,
        quarter: period === 'QUARTER' ? quarter : undefined,
        status,
      });
      setRows(data);
    } catch (e: unknown) {
      setRows([]);
      setError(e instanceof Error ? e.message : 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  }, [period, month, quarter, year, status]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalRevenue = useMemo(() => rows.reduce((s, r) => s + (r.revenue || 0), 0), [rows]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-800">
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors mr-1">
              <ArrowLeft size={20} className="text-gray-600" />
            </Link>
            <div className="bg-emerald-600 p-2 rounded-lg text-white">
              <BarChart3 size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Thống kê Khách hàng theo Doanh thu</h1>
              <p className="text-sm text-gray-500 mt-0.5">{title}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-gray-100 p-2 rounded-xl flex-wrap">
            <Calendar size={18} className="text-gray-500" />

            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as Period)}
              className="bg-transparent border-none font-medium text-gray-700 outline-none cursor-pointer"
            >
              <option value="MONTH">Theo tháng</option>
              <option value="QUARTER">Theo quý</option>
              <option value="YEAR">Theo năm</option>
            </select>

            {period === 'MONTH' && (
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="bg-transparent border-none font-medium text-gray-700 outline-none cursor-pointer"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>Tháng {m}</option>
                ))}
              </select>
            )}

            {period === 'QUARTER' && (
              <select
                value={quarter}
                onChange={(e) => setQuarter(Number(e.target.value))}
                className="bg-transparent border-none font-medium text-gray-700 outline-none cursor-pointer"
              >
                {[1, 2, 3, 4].map((q) => (
                  <option key={q} value={q}>{quarterLabel(q)}</option>
                ))}
              </select>
            )}

            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="bg-transparent border-none font-medium text-gray-700 outline-none cursor-pointer"
            >
              {[year - 1, year, year + 1].map((y) => (
                <option key={y} value={y}>Năm {y}</option>
              ))}
            </select>

            <span className="text-gray-300">|</span>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
              className="bg-transparent border-none font-medium text-gray-700 outline-none cursor-pointer"
              title="Trạng thái hóa đơn"
            >
              <option value="PAID">Đã thanh toán</option>
              <option value="UNPAID">Chưa thanh toán</option>
            </select>

            <button
              type="button"
              onClick={fetchData}
              disabled={loading}
              className="ml-1 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg font-medium shadow-sm transition-colors disabled:opacity-60"
            >
              {loading ? 'Đang tải…' : 'Lọc'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg px-4 py-3 flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Receipt size={18} className="text-emerald-600" />
              <h2 className="text-lg font-bold text-gray-900">Danh sách doanh thu theo khách hàng</h2>
            </div>
            <div className="text-sm text-gray-500">
              Tổng doanh thu: <span className="font-semibold text-emerald-700">{formatVnd(totalRevenue)}</span>
            </div>
          </div>

          {loading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-gray-500">
              <Loader2 size={18} className="animate-spin" /> Đang tải dữ liệu…
            </div>
          ) : rows.length === 0 ? (
            <div className="p-10 text-center text-gray-500">Không có dữ liệu trong khoảng đã chọn.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left border-b border-gray-200">
                  <tr>
                    <th className="p-4 font-semibold text-gray-700 w-[70px]">#</th>
                    <th className="p-4 font-semibold text-gray-700 whitespace-nowrap">Khách hàng</th>
                    <th className="p-4 font-semibold text-gray-700 whitespace-nowrap">Mã KH</th>
                    <th className="p-4 font-semibold text-gray-700 whitespace-nowrap text-right">Số HĐ</th>
                    <th className="p-4 font-semibold text-gray-700 whitespace-nowrap text-right">Doanh thu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.map((r, idx) => (
                    <tr key={`${r.customerId}-${idx}`} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 text-gray-600">{idx + 1}</td>
                      <td className="p-4 font-medium text-gray-900">{r.customerName || '—'}</td>
                      <td className="p-4 text-gray-600 font-mono">{r.customerId}</td>
                      <td className="p-4 text-gray-700 text-right">{r.invoiceCount ?? 0}</td>
                      <td className="p-4 font-bold text-emerald-700 text-right">{formatVnd(r.revenue ?? 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

