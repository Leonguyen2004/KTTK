import React, { useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Search, Users, UserCheck, UserX,
  Edit3, Save, X, Upload, Camera, Loader2,
  User, Phone, Mail, MapPin, CreditCard, Building2,
  CalendarDays, CheckCircle2, AlertCircle,
} from 'lucide-react';
import type { CustomerDTO, UpdateCustomerRequest } from '../services/customerApi';
import { searchCustomers, updateCustomer, uploadAvatar } from '../services/customerApi';

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

const GENDERS = ['MALE', 'FEMALE', 'OTHER'];
const STATUSES = ['ACTIVE', 'INACTIVE'];

function genderLabel(g: string | null) {
  if (g === 'MALE') return 'Nam';
  if (g === 'FEMALE') return 'Nữ';
  if (g === 'OTHER') return 'Khác';
  return '—';
}

function statusBadge(s: string) {
  if (s === 'ACTIVE')
    return (
      <span className="cust-badge cust-badge--active">
        <UserCheck size={13} /> Đang hoạt động
      </span>
    );
  return (
    <span className="cust-badge cust-badge--inactive">
      <UserX size={13} /> Không hoạt động
    </span>
  );
}

function Avatar({ url, name, size = 56 }: { url?: string | null; name: string; size?: number }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0].toUpperCase())
    .join('');
  if (url) {
    return (
      <img
        src={url}
        alt={name}
        width={size}
        height={size}
        className="cust-avatar-img"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div className="cust-avatar-placeholder" style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {initials || <User size={size * 0.5} />}
    </div>
  );
}

// ─────────────────────────────────────────────
// Edit Modal
// ─────────────────────────────────────────────

interface EditModalProps {
  customer: CustomerDTO;
  onClose: () => void;
  onSaved: (updated: CustomerDTO) => void;
}

const EditModal: React.FC<EditModalProps> = ({ customer, onClose, onSaved }) => {
  const [form, setForm] = useState<UpdateCustomerRequest>({
    name: customer.name,
    dateOfBirth: customer.dateOfBirth ?? '',
    gender: customer.gender ?? '',
    cccd: customer.cccd ?? '',
    phoneNumber: customer.phoneNumber ?? '',
    email: customer.email ?? '',
    address: customer.address ?? '',
    bankAccount: customer.bankAccount ?? '',
    bankName: customer.bankName ?? '',
    status: customer.status,
  });
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(customer.avatarUrl ?? null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (key: keyof UpdateCustomerRequest, val: string) =>
    setForm((f) => ({ ...f, [key]: val || null }));

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name?.trim()) { setError('Họ tên không được để trống'); return; }
    setSaving(true);
    setError(null);
    try {
      // Build payload — chỉ gửi field có giá trị (partial update)
      const payload: UpdateCustomerRequest = {};
      (Object.keys(form) as (keyof UpdateCustomerRequest)[]).forEach((k) => {
        const v = form[k];
        payload[k] = (v === '' ? null : v) as never;
      });
      let updated = await updateCustomer(customer.id, payload);
      if (avatarFile) {
        updated = await uploadAvatar(customer.id, avatarFile);
      }
      setSuccess(true);
      setTimeout(() => { onSaved(updated); onClose(); }, 900);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cust-modal-overlay" onClick={onClose}>
      <div className="cust-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="cust-modal-header">
          <div className="cust-modal-title">
            <Edit3 size={20} />
            <span>Cập nhật thông tin khách hàng</span>
          </div>
          <button className="cust-icon-btn" onClick={onClose} type="button">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="cust-modal-body">
          {/* Avatar upload */}
          <div className="cust-avatar-upload">
            <div className="cust-avatar-wrap">
              {avatarPreview
                ? <img src={avatarPreview} alt="avatar" className="cust-avatar-img cust-avatar-lg" />
                : <div className="cust-avatar-placeholder cust-avatar-lg">
                    {customer.name.split(' ').slice(-1)[0]?.[0]?.toUpperCase() ?? <User />}
                  </div>
              }
              <button
                type="button"
                className="cust-avatar-cam"
                onClick={() => fileRef.current?.click()}
                title="Đổi ảnh đại diện"
              >
                <Camera size={15} />
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleAvatarChange} />
            </div>
            <div className="cust-avatar-hint">
              <p className="cust-avatar-name">{customer.name}</p>
              <p className="cust-avatar-id">ID: {customer.id}</p>
              <button className="cust-upload-btn" type="button" onClick={() => fileRef.current?.click()}>
                <Upload size={13} /> Tải ảnh lên
              </button>
            </div>
          </div>

          {/* Fields grid */}
          <div className="cust-fields-grid">
            <FieldInput icon={<User size={15}/>} label="Họ và tên *" value={form.name ?? ''} onChange={v => set('name', v)} />
            <FieldInput icon={<CalendarDays size={15}/>} label="Ngày sinh" type="date" value={form.dateOfBirth ?? ''} onChange={v => set('dateOfBirth', v)} />
            <FieldSelect icon={<User size={15}/>} label="Giới tính" value={form.gender ?? ''} onChange={v => set('gender', v)}
              options={GENDERS.map(g => ({ value: g, label: genderLabel(g) }))} />
            <FieldInput icon={<CreditCard size={15}/>} label="CCCD" value={form.cccd ?? ''} onChange={v => set('cccd', v)} />
            <FieldInput icon={<Phone size={15}/>} label="Số điện thoại" value={form.phoneNumber ?? ''} onChange={v => set('phoneNumber', v)} />
            <FieldInput icon={<Mail size={15}/>} label="Email" type="email" value={form.email ?? ''} onChange={v => set('email', v)} />
            <div className="cust-field-full">
              <FieldInput icon={<MapPin size={15}/>} label="Địa chỉ" value={form.address ?? ''} onChange={v => set('address', v)} />
            </div>
            <FieldInput icon={<Building2 size={15}/>} label="Ngân hàng" value={form.bankName ?? ''} onChange={v => set('bankName', v)} />
            <FieldInput icon={<CreditCard size={15}/>} label="Số tài khoản" value={form.bankAccount ?? ''} onChange={v => set('bankAccount', v)} />
            <FieldSelect icon={<CheckCircle2 size={15}/>} label="Trạng thái" value={form.status ?? 'ACTIVE'} onChange={v => set('status', v)}
              options={STATUSES.map(s => ({ value: s, label: s === 'ACTIVE' ? 'Đang hoạt động' : 'Không hoạt động' }))} />
          </div>

          {/* Feedback */}
          {error && (
            <div className="cust-alert cust-alert--error">
              <AlertCircle size={16} /> {error}
            </div>
          )}
          {success && (
            <div className="cust-alert cust-alert--success">
              <CheckCircle2 size={16} /> Cập nhật thành công!
            </div>
          )}

          {/* Actions */}
          <div className="cust-modal-actions">
            <button type="button" className="cust-btn cust-btn--outline" onClick={onClose} disabled={saving}>
              Huỷ
            </button>
            <button type="submit" className="cust-btn cust-btn--primary" disabled={saving || success}>
              {saving ? <><Loader2 size={16} className="cust-spin" /> Đang lưu…</> : <><Save size={16} /> Lưu thay đổi</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Small helpers for form fields
function FieldInput({ icon, label, value, onChange, type = 'text' }: {
  icon: React.ReactNode; label: string; value: string;
  onChange: (v: string) => void; type?: string;
}) {
  return (
    <div className="cust-field">
      <label className="cust-label">{label}</label>
      <div className="cust-input-wrap">
        <span className="cust-input-icon">{icon}</span>
        <input className="cust-input" type={type} value={value} onChange={e => onChange(e.target.value)} />
      </div>
    </div>
  );
}

function FieldSelect({ icon, label, value, onChange, options }: {
  icon: React.ReactNode; label: string; value: string;
  onChange: (v: string) => void; options: { value: string; label: string }[];
}) {
  return (
    <div className="cust-field">
      <label className="cust-label">{label}</label>
      <div className="cust-input-wrap">
        <span className="cust-input-icon">{icon}</span>
        <select className="cust-input cust-select" value={value} onChange={e => onChange(e.target.value)}>
          <option value="">— Chọn —</option>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Customer Card
// ─────────────────────────────────────────────

interface CustomerCardProps {
  customer: CustomerDTO;
  onEdit: (c: CustomerDTO) => void;
}

const CustomerCard: React.FC<CustomerCardProps> = ({ customer, onEdit }) => (
  <div className="cust-card">
    <div className="cust-card-top">
      <Avatar url={customer.avatarUrl} name={customer.name} size={56} />
      <div className="cust-card-info">
        <p className="cust-card-name">{customer.name}</p>
        <p className="cust-card-id">#{customer.id}</p>
        {statusBadge(customer.status)}
      </div>
      <button className="cust-edit-btn" onClick={() => onEdit(customer)} title="Chỉnh sửa">
        <Edit3 size={16} />
      </button>
    </div>
    <div className="cust-card-details">
      {customer.phoneNumber && <DetailRow icon={<Phone size={13}/>} val={customer.phoneNumber} />}
      {customer.email && <DetailRow icon={<Mail size={13}/>} val={customer.email} />}
      {customer.cccd && <DetailRow icon={<CreditCard size={13}/>} val={customer.cccd} />}
      {customer.address && <DetailRow icon={<MapPin size={13}/>} val={customer.address} />}
      {(customer.bankName || customer.bankAccount) && (
        <DetailRow icon={<Building2 size={13}/>} val={[customer.bankName, customer.bankAccount].filter(Boolean).join(' — ')} />
      )}
    </div>
  </div>
);

function DetailRow({ icon, val }: { icon: React.ReactNode; val: string }) {
  return (
    <div className="cust-detail-row">
      <span className="cust-detail-icon">{icon}</span>
      <span className="cust-detail-val">{val}</span>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────

export const CustomerPage: React.FC = () => {
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [customers, setCustomers] = useState<CustomerDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<CustomerDTO | null>(null);

  const handleSearch = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const result = await searchCustomers(keyword.trim() || undefined, statusFilter || undefined);
      setCustomers(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Lỗi không xác định');
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [keyword, statusFilter]);

  const handleSaved = (updated: CustomerDTO) => {
    setCustomers(prev => prev.map(c => c.id === updated.id ? updated : c));
  };

  return (
    <>
      <style>{STYLES}</style>

      <div className="cust-page">
        {/* Header */}
        <header className="cust-header">
          <div className="cust-header-inner">
            <Link to="/" className="cust-back-btn">
              <ArrowLeft size={18} />
            </Link>
            <div className="cust-header-brand">
              <div className="cust-header-icon"><Users size={22} /></div>
              <span>Quản lý Khách hàng</span>
            </div>
          </div>
        </header>

        <main className="cust-main">
          {/* Search panel */}
          <section className="cust-search-panel">
            <h2 className="cust-section-title">Tìm kiếm khách hàng</h2>
            <form className="cust-search-form" onSubmit={handleSearch}>
              <div className="cust-search-input-wrap">
                <Search size={17} className="cust-search-icon" />
                <input
                  id="customer-keyword"
                  className="cust-search-input"
                  type="text"
                  placeholder="Tên, email, số điện thoại, CCCD…"
                  value={keyword}
                  onChange={e => setKeyword(e.target.value)}
                />
              </div>
              <select
                id="customer-status-filter"
                className="cust-status-select"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="">Tất cả trạng thái</option>
                <option value="ACTIVE">Đang hoạt động</option>
                <option value="INACTIVE">Không hoạt động</option>
              </select>
              <button
                id="customer-search-btn"
                type="submit"
                className="cust-btn cust-btn--primary"
                disabled={loading}
              >
                {loading ? <Loader2 size={16} className="cust-spin" /> : <Search size={16} />}
                Tìm kiếm
              </button>
            </form>
          </section>

          {/* Results */}
          {error && (
            <div className="cust-alert cust-alert--error cust-mt">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          {searched && !loading && !error && (
            <section className="cust-results">
              <p className="cust-results-count">
                {customers.length === 0
                  ? 'Không tìm thấy khách hàng nào.'
                  : `Tìm thấy ${customers.length} khách hàng`}
              </p>
              <div className="cust-grid">
                {customers.map(c => (
                  <CustomerCard key={c.id} customer={c} onEdit={setEditTarget} />
                ))}
              </div>
            </section>
          )}

          {!searched && !loading && (
            <div className="cust-empty-state">
              <div className="cust-empty-icon"><Users size={48} /></div>
              <p>Nhập từ khoá hoặc chọn trạng thái rồi bấm <strong>Tìm kiếm</strong></p>
            </div>
          )}
        </main>
      </div>

      {/* Edit Modal */}
      {editTarget && (
        <EditModal
          customer={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={handleSaved}
        />
      )}
    </>
  );
};

// ─────────────────────────────────────────────
// Scoped styles (no external CSS needed)
// ─────────────────────────────────────────────
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

.cust-page { min-height:100vh; background:#f0f4ff; font-family:'Inter',sans-serif; color:#1e293b; }

/* Header */
.cust-header { background:#fff; border-bottom:1px solid #e2e8f0; position:sticky; top:0; z-index:20;
  box-shadow:0 1px 8px rgba(0,0,0,.06); }
.cust-header-inner { max-width:1100px; margin:0 auto; padding:14px 24px; display:flex; align-items:center; gap:14px; }
.cust-back-btn { display:flex; align-items:center; justify-content:center; width:38px; height:38px;
  border-radius:10px; background:#f1f5f9; color:#475569; border:none; cursor:pointer; text-decoration:none;
  transition:background .2s; }
.cust-back-btn:hover { background:#e2e8f0; }
.cust-header-brand { display:flex; align-items:center; gap:10px; font-size:1.15rem; font-weight:700; color:#1e293b; }
.cust-header-icon { background:linear-gradient(135deg,#6366f1,#8b5cf6); color:#fff; border-radius:10px;
  width:40px; height:40px; display:flex; align-items:center; justify-content:center; }

/* Main */
.cust-main { max-width:1100px; margin:0 auto; padding:32px 24px; }

/* Search panel */
.cust-search-panel { background:#fff; border-radius:20px; padding:28px 28px 24px;
  box-shadow:0 2px 16px rgba(99,102,241,.08); margin-bottom:28px; }
.cust-section-title { font-size:1.1rem; font-weight:700; color:#1e293b; margin:0 0 18px; }
.cust-search-form { display:flex; gap:12px; flex-wrap:wrap; align-items:center; }
.cust-search-input-wrap { position:relative; flex:1; min-width:220px; }
.cust-search-icon { position:absolute; left:13px; top:50%; transform:translateY(-50%); color:#94a3b8; }
.cust-search-input { width:100%; padding:10px 14px 10px 40px; border:1.5px solid #e2e8f0; border-radius:10px;
  font-size:.95rem; font-family:inherit; background:#f8fafc; outline:none; box-sizing:border-box;
  transition:border-color .2s, box-shadow .2s; }
.cust-search-input:focus { border-color:#6366f1; box-shadow:0 0 0 3px rgba(99,102,241,.12); background:#fff; }
.cust-status-select { padding:10px 14px; border:1.5px solid #e2e8f0; border-radius:10px; font-size:.95rem;
  font-family:inherit; background:#f8fafc; outline:none; cursor:pointer;
  transition:border-color .2s; min-width:180px; }
.cust-status-select:focus { border-color:#6366f1; }

/* Buttons */
.cust-btn { display:inline-flex; align-items:center; gap:7px; padding:10px 20px; border-radius:10px;
  font-size:.93rem; font-weight:600; font-family:inherit; cursor:pointer; border:none;
  transition:all .2s; white-space:nowrap; }
.cust-btn--primary { background:linear-gradient(135deg,#6366f1,#8b5cf6); color:#fff; }
.cust-btn--primary:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 4px 14px rgba(99,102,241,.35); }
.cust-btn--primary:disabled { opacity:.65; cursor:not-allowed; }
.cust-btn--outline { background:#fff; color:#6366f1; border:1.5px solid #6366f1; }
.cust-btn--outline:hover:not(:disabled) { background:#f5f3ff; }

/* Customer grid */
.cust-results-count { font-size:.9rem; color:#64748b; margin-bottom:16px; font-weight:500; }
.cust-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(320px,1fr)); gap:18px; }

/* Card */
.cust-card { background:#fff; border-radius:18px; padding:20px; box-shadow:0 2px 12px rgba(0,0,0,.06);
  border:1px solid #e8edf5; transition:box-shadow .25s,transform .25s; }
.cust-card:hover { box-shadow:0 6px 24px rgba(99,102,241,.12); transform:translateY(-2px); }
.cust-card-top { display:flex; align-items:flex-start; gap:14px; margin-bottom:14px; }
.cust-card-info { flex:1; }
.cust-card-name { font-weight:700; font-size:1rem; color:#1e293b; margin:0 0 2px; }
.cust-card-id { font-size:.75rem; color:#94a3b8; margin:0 0 6px; }
.cust-edit-btn { display:flex; align-items:center; justify-content:center; width:34px; height:34px;
  border-radius:9px; background:#f1f5f9; color:#6366f1; border:none; cursor:pointer;
  transition:background .2s,color .2s; flex-shrink:0; }
.cust-edit-btn:hover { background:#ede9fe; color:#7c3aed; }
.cust-card-details { display:flex; flex-direction:column; gap:6px; border-top:1px solid #f1f5f9; padding-top:12px; }
.cust-detail-row { display:flex; align-items:flex-start; gap:8px; font-size:.83rem; color:#475569; }
.cust-detail-icon { color:#94a3b8; margin-top:1px; flex-shrink:0; }
.cust-detail-val { word-break:break-all; }

/* Badge */
.cust-badge { display:inline-flex; align-items:center; gap:4px; padding:3px 10px; border-radius:20px;
  font-size:.75rem; font-weight:600; }
.cust-badge--active { background:#dcfce7; color:#16a34a; }
.cust-badge--inactive { background:#fee2e2; color:#dc2626; }

/* Avatar */
.cust-avatar-img { border-radius:50%; object-fit:cover; flex-shrink:0; }
.cust-avatar-placeholder { border-radius:50%; background:linear-gradient(135deg,#6366f1,#a78bfa);
  color:#fff; display:flex; align-items:center; justify-content:center; font-weight:700; flex-shrink:0; }
.cust-avatar-lg { width:80px!important; height:80px!important; font-size:28px!important; }

/* Empty state */
.cust-empty-state { text-align:center; padding:80px 24px; color:#94a3b8; }
.cust-empty-icon { margin-bottom:16px; opacity:.35; }
.cust-empty-state p { font-size:.95rem; }

/* Alert */
.cust-alert { display:flex; align-items:center; gap:8px; padding:11px 16px; border-radius:10px; font-size:.88rem; }
.cust-alert--error { background:#fef2f2; color:#dc2626; border:1px solid #fecaca; }
.cust-alert--success { background:#f0fdf4; color:#16a34a; border:1px solid #bbf7d0; }
.cust-mt { margin-bottom:20px; }

/* Modal overlay */
.cust-modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,.45); backdrop-filter:blur(4px);
  display:flex; align-items:center; justify-content:center; z-index:50; padding:16px; }
.cust-modal { background:#fff; border-radius:24px; width:100%; max-width:680px; max-height:90vh;
  overflow-y:auto; box-shadow:0 20px 60px rgba(0,0,0,.2); display:flex; flex-direction:column; }
.cust-modal-header { display:flex; align-items:center; justify-content:space-between;
  padding:22px 26px 16px; border-bottom:1px solid #f1f5f9; position:sticky; top:0; background:#fff; z-index:1; }
.cust-modal-title { display:flex; align-items:center; gap:10px; font-size:1.05rem; font-weight:700; color:#1e293b; }
.cust-icon-btn { display:flex; align-items:center; justify-content:center; width:34px; height:34px;
  border-radius:9px; background:#f1f5f9; color:#64748b; border:none; cursor:pointer; transition:background .2s; }
.cust-icon-btn:hover { background:#e2e8f0; }
.cust-modal-body { padding:22px 26px 26px; display:flex; flex-direction:column; gap:20px; }

/* Avatar upload in modal */
.cust-avatar-upload { display:flex; align-items:center; gap:18px; padding-bottom:20px;
  border-bottom:1px solid #f1f5f9; }
.cust-avatar-wrap { position:relative; flex-shrink:0; }
.cust-avatar-cam { position:absolute; bottom:0; right:0; width:26px; height:26px; border-radius:50%;
  background:#6366f1; color:#fff; border:2px solid #fff; cursor:pointer; display:flex;
  align-items:center; justify-content:center; }
.cust-avatar-name { font-weight:700; font-size:1rem; color:#1e293b; margin:0 0 2px; }
.cust-avatar-id { font-size:.8rem; color:#94a3b8; margin:0 0 8px; }
.cust-upload-btn { display:inline-flex; align-items:center; gap:5px; padding:5px 13px; border-radius:8px;
  background:#ede9fe; color:#7c3aed; font-size:.8rem; font-weight:600; border:none; cursor:pointer;
  transition:background .2s; }
.cust-upload-btn:hover { background:#ddd6fe; }

/* Fields grid */
.cust-fields-grid { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
.cust-field-full { grid-column:1/-1; }
.cust-field { display:flex; flex-direction:column; gap:5px; }
.cust-label { font-size:.8rem; font-weight:600; color:#475569; }
.cust-input-wrap { position:relative; }
.cust-input-icon { position:absolute; left:11px; top:50%; transform:translateY(-50%); color:#94a3b8; }
.cust-input,.cust-select { width:100%; padding:9px 12px 9px 34px; border:1.5px solid #e2e8f0;
  border-radius:9px; font-size:.88rem; font-family:inherit; background:#f8fafc; outline:none;
  box-sizing:border-box; transition:border-color .2s,box-shadow .2s; }
.cust-input:focus,.cust-select:focus { border-color:#6366f1; box-shadow:0 0 0 3px rgba(99,102,241,.1); background:#fff; }
.cust-select { -webkit-appearance:none; cursor:pointer; }

/* Modal actions */
.cust-modal-actions { display:flex; justify-content:flex-end; gap:10px; padding-top:4px; }

/* Spin animation */
@keyframes cust-spin { to { transform:rotate(360deg); } }
.cust-spin { animation:cust-spin .7s linear infinite; }

@media(max-width:600px){
  .cust-fields-grid { grid-template-columns:1fr; }
  .cust-field-full { grid-column:unset; }
  .cust-search-form { flex-direction:column; }
  .cust-search-input-wrap,.cust-status-select { width:100%; }
}
`;
