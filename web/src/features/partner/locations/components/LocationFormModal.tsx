import React, { useState } from 'react';
import {
  Loader2, Check, AlertTriangle, CheckCircle2,
  ChevronDown, Upload,
} from 'lucide-react';
import { apiClient } from '../../../../shared/services/api-client';
import { useCreateLocation } from '../services/use-create-location';
import { useUpdateLocation } from '../services/use-update-location';
import {
  TYPE_LABEL,
  WASTE_LABEL,
  CAPABILITY_LABEL,
  SITE_TYPE_LABEL,
  inputCls,
} from '../services/constants';
import type {
  Location,
  LocationType,
  LocationCapabilityType,
  CollectionSiteType,
  WasteType,
  AcceptedWasteType,
  CollectionProfile,
} from '../services/types';
import { locationFormSchema } from '../services/schemas';
import { Modal } from '../../../../shared/components';

const ALL_WASTE_TYPES: WasteType[] = ['PLASTIC', 'PAPER', 'BATTERY', 'GLASS', 'METAL', 'E_WASTE', 'TEXTILE', 'OTHER'];
const ALL_CAPABILITY_TYPES: LocationCapabilityType[] = ['COLLECTION', 'REWARD_PICKUP'];
const ALL_LOCATION_TYPES: LocationType[] = ['BIN', 'CENTER', 'COLLECTION_POINT'];
const ALL_SITE_TYPES: CollectionSiteType[] = ['MACHINE', 'COUNTER', 'BIN'];

const selectCls =
  'w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all appearance-none cursor-pointer';

interface LocationFormState {
  name: string;
  address: string;
  latitude: string;
  longitude: string;
  type: LocationType;
  contactPhone: string;
  avatarUrl: string;
  capabilities: LocationCapabilityType[];
  acceptedWasteTypes: AcceptedWasteType[];
  collectionProfile: CollectionProfile;
}

const emptyForm = (): LocationFormState => ({
  name: '',
  address: '',
  latitude: '',
  longitude: '',
  type: 'COLLECTION_POINT',
  contactPhone: '',
  avatarUrl: '',
  capabilities: ['COLLECTION'],
  acceptedWasteTypes: [],
  collectionProfile: { siteType: 'COUNTER', requiresStaffConfirmation: false, instructions: '' },
});

const locationToForm = (loc: Location): LocationFormState => ({
  name: loc.name,
  address: loc.address,
  latitude: loc.latitude !== undefined ? String(loc.latitude) : '',
  longitude: loc.longitude !== undefined ? String(loc.longitude) : '',
  type: loc.type,
  contactPhone: loc.contactPhone ?? '',
  avatarUrl: loc.avatarUrl ?? '',
  capabilities: loc.capabilities?.map((c) => typeof c === 'string' ? c : (c as { capability: LocationCapabilityType }).capability) ?? [],
  acceptedWasteTypes: loc.acceptedWasteTypes ?? [],
  collectionProfile: loc.collectionProfile ?? { siteType: 'COUNTER', requiresStaffConfirmation: false },
});

const getErrorMessage = (err: unknown, fallback: string): string => {
  const axiosErr = err as { response?: { data?: { message?: string } } };
  return axiosErr?.response?.data?.message || fallback;
};

export interface LocationFormModalProps {
  editTarget: Location | null;
  onClose: () => void;
}

export const LocationFormModal: React.FC<LocationFormModalProps> = ({ editTarget, onClose }) => {
  const isEdit = !!editTarget;
  const createMutation = useCreateLocation();
  const updateMutation = useUpdateLocation();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const [form, setForm] = useState<LocationFormState>(
    editTarget ? locationToForm(editTarget) : emptyForm()
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');

  const set = <K extends keyof LocationFormState>(k: K, v: LocationFormState[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  // capabilities toggle
  const toggleCapability = (cap: LocationCapabilityType) => {
    set('capabilities', form.capabilities.includes(cap)
      ? form.capabilities.filter((c) => c !== cap)
      : [...form.capabilities, cap]
    );
  };

  // waste types
  const hasWaste = (wt: WasteType) => form.acceptedWasteTypes.some((a) => a.wasteType === wt);
  const toggleWaste = (wt: WasteType) => {
    if (hasWaste(wt)) {
      set('acceptedWasteTypes', form.acceptedWasteTypes.filter((a) => a.wasteType !== wt));
    } else {
      set('acceptedWasteTypes', [...form.acceptedWasteTypes, { wasteType: wt }]);
    }
  };
  const setWasteNote = (wt: WasteType, note: string) => {
    set('acceptedWasteTypes', form.acceptedWasteTypes.map((a) =>
      a.wasteType === wt ? { ...a, conditionNote: note } : a
    ));
  };

  // collectionProfile
  const setProfile = <K extends keyof CollectionProfile>(k: K, v: CollectionProfile[K]) =>
    set('collectionProfile', { ...form.collectionProfile, [k]: v });

  const [isUploading, setIsUploading] = useState(false);
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      setSubmitError('');
      const formData = new FormData();
      formData.append('file', file);

      const res = await apiClient.post('/uploads/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        set('avatarUrl', res.data.url);
      }
    } catch (err: unknown) {
      setSubmitError(getErrorMessage(err, 'Có lỗi khi tải ảnh lên'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = () => {
    setErrors({});
    setSubmitError('');

    // Zod validation for core fields
    const zodResult = locationFormSchema.safeParse({
      name: form.name,
      address: form.address,
      contactPhone: form.contactPhone || undefined,
      latitude: form.latitude ? Number(form.latitude) : undefined,
      longitude: form.longitude ? Number(form.longitude) : undefined,
    });

    if (!zodResult.success) {
      const fieldErrors: Record<string, string> = {};
      zodResult.error.issues.forEach((issue) => {
        const key = String(issue.path[0]);
        fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    const dto = {
      name: form.name,
      address: form.address,
      type: form.type,
      contactPhone: form.contactPhone || undefined,
      avatarUrl: form.avatarUrl || undefined,
      latitude: form.latitude ? Number(form.latitude) : undefined,
      longitude: form.longitude ? Number(form.longitude) : undefined,
      capabilities: form.capabilities.length > 0 ? form.capabilities : undefined,
      acceptedWasteTypes: form.acceptedWasteTypes.length > 0
        ? form.acceptedWasteTypes.map(({ wasteType, conditionNote }) => ({ wasteType, conditionNote }))
        : undefined,
      collectionProfile:
        form.collectionProfile.siteType ||
          form.collectionProfile.instructions ||
          form.collectionProfile.requiresStaffConfirmation !== undefined
          ? {
              siteType: form.collectionProfile.siteType,
              instructions: form.collectionProfile.instructions,
              requiresStaffConfirmation: form.collectionProfile.requiresStaffConfirmation,
            }
          : undefined,
    };

    if (isEdit && editTarget) {
      updateMutation.mutate(
        { id: editTarget.id, dto },
        {
          onSuccess: () => onClose(),
          onError: (err: unknown) =>
            setSubmitError(getErrorMessage(err, 'Có lỗi khi cập nhật điểm thu gom')),
        }
      );
    } else {
      createMutation.mutate(dto, {
        onSuccess: () => onClose(),
        onError: (err: unknown) =>
          setSubmitError(getErrorMessage(err, 'Có lỗi khi tạo điểm thu gom')),
      });
    }
  };

  return (
    <Modal
      title={
        <div>
          <span className="text-base font-bold text-slate-900 block">
            {isEdit ? 'Cập nhật điểm thu gom' : 'Thêm điểm thu gom mới'}
          </span>
          <span className="text-xs text-slate-400 mt-0.5 font-normal block">
            {isEdit ? `Đang sửa: ${editTarget.name}` : 'Điền thông tin để tạo địa điểm mới'}
          </span>
        </div>
      }
      onClose={onClose}
      maxWidth="2xl"
      footer={
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors"
          >
            Huỷ
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isPending}
            className="flex items-center gap-2 px-5 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl cursor-pointer active:scale-[0.98] transition-all shadow-sm shadow-emerald-600/20"
          >
            {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            {isEdit ? 'Lưu thay đổi' : 'Tạo điểm thu gom'}
          </button>
        </div>
      }
    >
      <div className="p-6 space-y-6">
        {/* ── Basic Info ── */}
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Thông tin cơ bản</p>
          <div className="space-y-4">

            {/* Avatar */}
            <div className="space-y-1.5 flex flex-col">
              <label className="text-xs font-semibold text-slate-600">Ảnh đại diện</label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center relative">
                  {form.avatarUrl ? (
                    <img src={form.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <Upload className="w-6 h-6 text-slate-400" />
                  )}
                  {isUploading && (
                    <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                    </div>
                  )}
                </div>
                <div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={isUploading}
                    id="avatar-upload"
                    className="hidden"
                  />
                  <label
                    htmlFor="avatar-upload"
                    className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg cursor-pointer transition-colors"
                  >
                    Tải ảnh lên
                  </label>
                  <p className="text-[10px] text-slate-400 mt-1.5">Định dạng JPEG, PNG. Tối đa 5MB.</p>
                </div>
              </div>
            </div>

            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                Tên điểm thu gom <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="VD: Điểm thu gom Q.1 – Nguyễn Huệ"
                className={inputCls}
              />
              {errors.name && <p className="text-xs text-rose-500">{errors.name}</p>}
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">
                Địa chỉ <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
                className={inputCls}
              />
              {errors.address && <p className="text-xs text-rose-500">{errors.address}</p>}
            </div>

            {/* Coordinates */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Vĩ độ (Latitude)</label>
                <input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={(e) => set('latitude', e.target.value)}
                  placeholder="VD: 10.7769"
                  className={inputCls}
                />
                {errors.latitude && <p className="text-xs text-rose-500">{errors.latitude}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Kinh độ (Longitude)</label>
                <input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={(e) => set('longitude', e.target.value)}
                  placeholder="VD: 106.7009"
                  className={inputCls}
                />
                {errors.longitude && <p className="text-xs text-rose-500">{errors.longitude}</p>}
              </div>
            </div>

            {/* Type + Phone */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Loại địa điểm</label>
                <div className="relative">
                  <select
                    value={form.type}
                    onChange={(e) => set('type', e.target.value as LocationType)}
                    className={selectCls}
                  >
                    {ALL_LOCATION_TYPES.map((t) => (
                      <option key={t} value={t}>{TYPE_LABEL[t]}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Số điện thoại liên hệ</label>
                <input
                  type="tel"
                  value={form.contactPhone}
                  onChange={(e) => set('contactPhone', e.target.value)}
                  placeholder="0912 345 678"
                  className={inputCls}
                />
                {errors.contactPhone && <p className="text-xs text-rose-500">{errors.contactPhone}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* ── Capabilities ── */}
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Khả năng của điểm</p>
          <div className="flex gap-3 flex-wrap">
            {ALL_CAPABILITY_TYPES.map((cap) => {
              const active = form.capabilities.includes(cap);
              return (
                <button
                  key={cap}
                  type="button"
                  onClick={() => toggleCapability(cap)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${active
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                >
                  {active
                    ? <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    : <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                  }
                  {CAPABILITY_LABEL[cap]}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Accepted Waste Types ── */}
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Loại rác chấp nhận</p>
          <div className="space-y-2">
            {ALL_WASTE_TYPES.map((wt) => {
              const active = hasWaste(wt);
              const entry = form.acceptedWasteTypes.find((a) => a.wasteType === wt);
              return (
                <div key={wt} className={`rounded-xl border p-3 transition-all ${active ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-100 bg-slate-50/50'}`}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleWaste(wt)}
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors ${active ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 bg-white'
                        }`}
                    >
                      {active && <Check className="w-3 h-3 text-white" />}
                    </button>
                    <span className="text-sm font-medium text-slate-700">{WASTE_LABEL[wt]}</span>
                  </div>
                  {active && (
                    <div className="mt-2 ml-7">
                      <input
                        type="text"
                        value={entry?.conditionNote ?? ''}
                        onChange={(e) => setWasteNote(wt, e.target.value)}
                        placeholder="Điều kiện tiếp nhận (tuỳ chọn)..."
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-emerald-400 transition-all"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Collection Profile ── */}
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Hồ sơ điểm thu gom</p>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">Loại điểm tiếp nhận</label>
              <div className="relative">
                <select
                  value={form.collectionProfile.siteType ?? ''}
                  onChange={(e) => setProfile('siteType', e.target.value as CollectionSiteType || undefined)}
                  className={selectCls}
                >
                  <option value="">-- Chọn loại điểm --</option>
                  {ALL_SITE_TYPES.map((s) => (
                    <option key={s} value={s}>{SITE_TYPE_LABEL[s]}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">Hướng dẫn gửi rác</label>
              <textarea
                value={form.collectionProfile.instructions ?? ''}
                onChange={(e) => setProfile('instructions', e.target.value)}
                rows={3}
                placeholder="Hướng dẫn cụ thể cho người dùng khi đến gửi rác..."
                className={`${inputCls} resize-none`}
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={form.collectionProfile.requiresStaffConfirmation}
                onClick={() => setProfile('requiresStaffConfirmation', !form.collectionProfile.requiresStaffConfirmation)}
                className={`relative inline-flex w-10 h-5.5 rounded-full transition-colors cursor-pointer ${form.collectionProfile.requiresStaffConfirmation ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
              >
                <span className={`inline-block w-4 h-4 mt-0.5 ml-0.5 rounded-full bg-white shadow-sm transform transition-transform ${form.collectionProfile.requiresStaffConfirmation ? 'translate-x-4.5' : 'translate-x-0'
                  }`} />
              </button>
              <span className="text-sm text-slate-700">Yêu cầu nhân viên xác nhận khi nhận rác</span>
            </div>
          </div>
        </div>

        {submitError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            {submitError}
          </div>
        )}
      </div>
    </Modal>
  );
};
