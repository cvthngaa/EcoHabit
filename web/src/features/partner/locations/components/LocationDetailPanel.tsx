import React from 'react';
import {
  Pencil, X, Phone, MapPin, Info, Shield, Package, Recycle,
} from 'lucide-react';
import {
  STATUS_LABEL,
  STATUS_COLOR,
  TYPE_LABEL,
  WASTE_LABEL,
  CAPABILITY_LABEL,
  SITE_TYPE_LABEL,
} from '../services/constants';
import type { Location, LocationCapabilityType } from '../services/types';
import { Badge, IconButton } from '../../../../shared/components';

export interface LocationDetailPanelProps {
  location: Location;
  onClose: () => void;
  onEdit: () => void;
}

export const LocationDetailPanel: React.FC<LocationDetailPanelProps> = ({ location, onClose, onEdit }) => {
  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-y-auto border-l border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Panel Header */}
        <div className="sticky top-0 bg-white border-b border-slate-100 px-5 py-4 flex items-center justify-between z-10">
          <div>
            <h3 className="text-sm font-bold text-slate-900">{location.name}</h3>
            <Badge label={STATUS_LABEL[location.status]} className={STATUS_COLOR[location.status]} />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onEdit}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Sửa
            </button>
            <IconButton
              onClick={onClose}
              icon={<X />}
              variant="ghost"
              size="sm"
              aria-label="Đóng chi tiết"
              className="text-slate-400 hover:text-slate-600 ml-1"
            />
          </div>
        </div>

        <div className="flex-1 p-5 space-y-6">
          {/* Basic Info */}
          <div className="space-y-3">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Thông tin cơ bản</p>
            {location.avatarUrl && (
              <div className="w-full h-32 rounded-xl overflow-hidden mb-4 border border-slate-200">
                <img src={location.avatarUrl} alt={location.name} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="space-y-2 text-sm">
              <div className="flex gap-2 items-start">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <span className="text-slate-700">{location.address}</span>
              </div>
              {location.contactPhone && (
                <div className="flex gap-2 items-center">
                  <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="text-slate-700">{location.contactPhone}</span>
                </div>
              )}
              <div className="flex gap-2 items-center">
                <Package className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span className="text-slate-700">{TYPE_LABEL[location.type]}</span>
              </div>
              {(location.latitude || location.longitude) && (
                <div className="flex gap-2 items-center">
                  <MapPin className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span className="text-slate-500 text-xs">
                    {location.latitude}, {location.longitude}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Capabilities */}
          {location.capabilities && location.capabilities.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Khả năng</p>
              <div className="flex flex-wrap gap-2">
                {location.capabilities.map((cap) => {
                  const capStr = typeof cap === 'string' ? cap : (cap as { capability: LocationCapabilityType }).capability;
                  return (
                    <Badge
                      key={capStr}
                      label={CAPABILITY_LABEL[capStr as LocationCapabilityType]}
                      className={capStr === 'COLLECTION' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Accepted waste types */}
          {location.acceptedWasteTypes && location.acceptedWasteTypes.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Loại rác chấp nhận</p>
              <div className="space-y-1.5">
                {location.acceptedWasteTypes.map(({ wasteType, conditionNote }) => (
                  <div key={wasteType} className="flex items-start gap-2">
                    <Recycle className="w-3.5 h-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="text-sm text-slate-700 font-medium">{WASTE_LABEL[wasteType]}</span>
                      {conditionNote && (
                        <p className="text-xs text-slate-400 mt-0.5">{conditionNote}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Collection Profile */}
          {location.collectionProfile && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Hồ sơ điểm thu gom</p>
              <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm text-slate-700">
                {location.collectionProfile.siteType && (
                  <div className="flex items-center gap-2">
                    <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>Loại điểm: <strong>{SITE_TYPE_LABEL[location.collectionProfile.siteType]}</strong></span>
                  </div>
                )}
                {location.collectionProfile.instructions && (
                  <div className="flex gap-2 items-start">
                    <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{location.collectionProfile.instructions}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>
                    {location.collectionProfile.requiresStaffConfirmation
                      ? 'Cần nhân viên xác nhận'
                      : 'Không cần nhân viên xác nhận'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
