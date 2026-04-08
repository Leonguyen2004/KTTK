import React from 'react';
import { Link } from 'react-router-dom';
import { Building, Receipt, PlusCircle, Users, BarChart3 } from 'lucide-react';

export const HomePage: React.FC = () => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-800">
            <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-3">
                    <div className="bg-blue-600 p-2 rounded-lg text-white">
                        <Building size={24} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900">Quản lý Hệ thống Toà nhà</h1>
                </div>
            </header>

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col items-center justify-center">
                <div className="text-center mb-16">
                    <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
                        Chào mừng, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-violet-600">Quản trị viên</span>
                    </h2>
                    <p className="mt-6 text-xl text-gray-500 max-w-2xl mx-auto font-medium">
                        Quản lý điện nước, theo dõi trạng thái biên lai và khởi tạo hóa đơn hàng tháng một cách nhanh chóng và dễ dàng.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 w-full max-w-6xl">
                    <Link
                        to="/readings"
                        className="group relative bg-white p-8 rounded-3xl shadow-sm border border-gray-200 hover:shadow-2xl hover:border-blue-300 transition-all duration-300 overflow-hidden transform hover:-translate-y-1"
                    >
                        <div className="absolute right-0 top-0 -mr-16 -mt-16 bg-blue-50 w-48 h-48 rounded-full opacity-60 group-hover:scale-[2] transition-transform duration-700 ease-in-out"></div>
                        <div className="relative z-10">
                            <div className="bg-blue-100 text-blue-600 w-16 h-16 flex items-center justify-center rounded-2xl mb-6 shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                                <PlusCircle size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-700 transition-colors">Ghi chỉ số Dịch vụ</h3>
                            <p className="text-gray-600 leading-relaxed text-lg">
                                Ghi nhận lượng tiêu thụ điện nước và các loại dịch vụ dựa trên chỉ số tiêu thụ mỗi tháng của khách thuê.
                            </p>
                        </div>
                    </Link>

                    <Link
                        to="/invoices"
                        className="group relative bg-white p-8 rounded-3xl shadow-sm border border-gray-200 hover:shadow-2xl hover:border-violet-300 transition-all duration-300 overflow-hidden transform hover:-translate-y-1"
                    >
                        <div className="absolute right-0 top-0 -mr-16 -mt-16 bg-violet-50 w-48 h-48 rounded-full opacity-60 group-hover:scale-[2] transition-transform duration-700 ease-in-out"></div>
                        <div className="relative z-10">
                            <div className="bg-violet-100 text-violet-600 w-16 h-16 flex items-center justify-center rounded-2xl mb-6 shadow-inner group-hover:bg-violet-600 group-hover:text-white transition-colors duration-300">
                                <Receipt size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-violet-700 transition-colors">Quản lý Hóa đơn</h3>
                            <p className="text-gray-600 leading-relaxed text-lg">
                                Kiểm tra, xem trước các chi phí sinh hoạt hàng tháng, thêm ghi chú và xuất bản file PDF hóa đơn.
                            </p>
                        </div>
                    </Link>

                    <Link
                        to="/customers"
                        className="group relative bg-white p-8 rounded-3xl shadow-sm border border-gray-200 hover:shadow-2xl hover:border-emerald-300 transition-all duration-300 overflow-hidden transform hover:-translate-y-1"
                    >
                        <div className="absolute right-0 top-0 -mr-16 -mt-16 bg-emerald-50 w-48 h-48 rounded-full opacity-60 group-hover:scale-[2] transition-transform duration-700 ease-in-out"></div>
                        <div className="relative z-10">
                            <div className="bg-emerald-100 text-emerald-600 w-16 h-16 flex items-center justify-center rounded-2xl mb-6 shadow-inner group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                                <Users size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-emerald-700 transition-colors">Quản lý Khách hàng</h3>
                            <p className="text-gray-600 leading-relaxed text-lg">
                                Tìm kiếm, xem và cập nhật thông tin cá nhân, liên lạc, ngân hàng và ảnh đại diện của khách hàng.
                            </p>
                        </div>
                    </Link>

                    <Link
                        to="/stats/customers-revenue"
                        className="group relative bg-white p-8 rounded-3xl shadow-sm border border-gray-200 hover:shadow-2xl hover:border-emerald-300 transition-all duration-300 overflow-hidden transform hover:-translate-y-1"
                    >
                        <div className="absolute right-0 top-0 -mr-16 -mt-16 bg-emerald-50 w-48 h-48 rounded-full opacity-60 group-hover:scale-[2] transition-transform duration-700 ease-in-out"></div>
                        <div className="relative z-10">
                            <div className="bg-emerald-100 text-emerald-600 w-16 h-16 flex items-center justify-center rounded-2xl mb-6 shadow-inner group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                                <BarChart3 size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-emerald-700 transition-colors">Thống kê Doanh thu</h3>
                            <p className="text-gray-600 leading-relaxed text-lg">
                                Xem doanh thu theo khách hàng, lọc theo tháng, quý hoặc năm.
                            </p>
                        </div>
                    </Link>
                </div>
            </main>
        </div>
    );
};
