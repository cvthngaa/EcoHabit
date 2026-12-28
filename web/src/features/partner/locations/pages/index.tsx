import React, { useState, useMemo } from 'react';
import {
  Plus, Eye, Pencil, Phone, MapPin, SlidersHorizontal, RefreshCw, Map, List,
} from 'lucide-react';
import { useGetLocations } from '../services/use-get-locations';
import {
  STATUS_LABEL,
  STATUS_COLOR,
  TYPE_LABEL,
  WASTE_LABEL,
  CAPABILITY_LABEL,
} from '../services/constants';
import type {
  Location,
  LocationType,
  LocationCapabilityType,
  WasteType,
  LocationStatus,
} from '../services/types';
import LocationMap from '../components/location-map';
import { LocationFormModal } from '../components/LocationFormModal';
import { LocationDetailPanel } from '../components/LocationDetailPanel';
import { LocationTransactionsPanel } from '../components/LocationTransactionsPanel';
import { Badge, DataTable, SearchFilterBar } from '../../../../shared/components';

const ALL_WASTE_TYPES: WasteType[] = ['PLASTIC', 'PAPER', 'BATTERY', 'GLASS', 'METAL', 'E_WASTE', 'TEXTILE', 'OTHER'];
const ALL_LOCATION_TYPES: LocationType[] = ['BIN', 'CENTER', 'COLLECTION_POINT'];
const ALL_LOCATION_STATUSES: LocationStatus[] = ['PENDING', 'APPROVED', 'REJECTED', 'INACTIVE'];

type ActiveTab = 'locations' | 'transactions';

export const Locations: React.FC = () => {
  const { data: locations = [], isLoading, refetch } = useGetLocations();

  // Filters
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<LocationStatus | 'ALL'>('ALL');
  const [filterType, setFilterType] = useState<LocationType | 'ALL'>('ALL');
  const [filterWaste, setFilterWaste] = useState<WasteType | 'ALL'>('ALL');

  // UI state
  const [activeTab, setActiveTab] = useState<ActiveTab>('locations');
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Location | null>(null);
  const [detailTarget, setDetailTarget] = useState<Location | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  const filteredLocations = useMemo(() => {
    return locations
      .filter((loc) => {
        const q = search.toLowerCase();
        return (
          loc.name.toLowerCase().includes(q) ||
          loc.address.toLowerCase().includes(q)
        );
      })
      .filter((loc) => filterStatus === 'ALL' || loc.status === filterStatus)
      .filter((loc) => filterType === 'ALL' || loc.type === filterType)
      .filter((loc) => {
        if (filterWaste === 'ALL') return true;
        return loc.acceptedWasteTypes?.some((a) => a.wasteType === filterWaste);
      });
  }, [locations, search, filterStatus, filterType, filterWaste]);

  const openCreate = () => { setEditTarget(null); setShowForm(true); };
  const openEdit = (loc: Location) => { setEditTarget(loc); setShowForm(true); setDetailTarget(null); };
  const closeForm = () => { setShowForm(false); setEditTarget(null); refetch(); };

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Điểm thu gom</h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý các địa điểm người dùng có thể gửi rác và check-in.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm shadow-emerald-600/20 cursor-pointer active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" />
          Thêm điểm thu gom
        </button>
      </div>

      {/* Tab Bar */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl w-fit">
        {([['locations', 'Điểm thu gom'], ['transactions', 'Giao dịch chờ duyệt']] as [ActiveTab, string][]).map(([tab, label]) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 text-sm font-semibold rounded-xl cursor-pointer transition-all ${activeTab === tab
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
              }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Locations Tab ── */}
      {activeTab === 'locations' && (
        <div className="space-y-4">
          {/* Filters */}
          <SearchFilterBar
            searchPlaceholder="Tìm theo tên hoặc địa chỉ..."
            searchValue={search}
            onSearchChange={setSearch}
            filters={[
              {
                key: 'status',
                value: filterStatus,
                onChange: (v) => setFilterStatus(v as LocationStatus | 'ALL'),
                placeholder: 'Tất cả trạng thái',
                options: ALL_LOCATION_STATUSES.map(s => ({ value: s, label: STATUS_LABEL[s] })),
              },
              {
                key: 'type',
                value: filterType,
                onChange: (v) => setFilterType(v as LocationType | 'ALL'),
                placeholder: 'Tất cả loại',
                options: ALL_LOCATION_TYPES.map(t => ({ value: t, label: TYPE_LABEL[t] })),
              },
              {
                key: 'waste',
                value: filterWaste,
                onChange: (v) => setFilterWaste(v as WasteType | 'ALL'),
                placeholder: 'Tất cả loại rác',
                options: ALL_WASTE_TYPES.map(w => ({ value: w, label: WASTE_LABEL[w] })),
              }
            ]}
            actions={
              <>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 ml-auto">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{filteredLocations.length} / {locations.length} điểm</span>
                </div>
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg ml-2">
                  <button
                    onClick={() => setViewMode('list')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${viewMode === 'list'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                      }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    Danh sách
                  </button>
                  <button
                    onClick={() => setViewMode('map')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${viewMode === 'map'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                      }`}
                  >
                    <Map className="w-3.5 h-3.5" />
                    Bản đồ
                  </button>
                </div>
                <button
                  onClick={() => refetch()}
                  className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer ml-1"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </>
            }
          />

          {/* Locations Content: Map or List */}
          {viewMode === 'map' ? (
            <LocationMap
              locations={filteredLocations}
              onViewDetail={(loc) => setDetailTarget(loc as Location)}
            />
          ) : (
            <DataTable
              data={filteredLocations}
              isLoading={isLoading}
              loadingMessage="Đang tải danh sách điểm thu gom..."
              emptyIcon={<MapPin className="w-10 h-10" />}
              emptyTitle="Không có điểm thu gom nào"
              emptyDescription="Thêm điểm mới hoặc thay đổi bộ lọc"
              emptyClassName="py-20"
              emptyAction={
                <button
                  onClick={openCreate}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Thêm điểm thu gom
                </button>
              }
              columns={[
                {
                  header: 'Tên / Địa chỉ',
                  className: 'max-w-[240px]',
                  render: (loc) => (
                    <>
                      <p className="font-semibold text-slate-900 truncate">{loc.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        {loc.address}
                      </p>
                      {(loc.latitude || loc.longitude) && (
                        <p className="text-[10px] text-slate-300 mt-0.5">
                          {loc.latitude}, {loc.longitude}
                        </p>
                      )}
                    </>
                  ),
                },
                {
                  header: 'Loại',
                  render: (loc) => (
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-lg font-medium">
                      {TYPE_LABEL[loc.type]}
                    </span>
                  ),
                },
                {
                  header: 'Liên hệ',
                  render: (loc) => loc.contactPhone ? (
                    <span className="text-xs flex items-center gap-1 text-slate-600">
                      <Phone className="w-3 h-3" />
                      {loc.contactPhone}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-300">—</span>
                  ),
                },
                {
                  header: 'Loại rác',
                  render: (loc) => (
                    <div className="flex flex-wrap gap-1">
                      {loc.acceptedWasteTypes && loc.acceptedWasteTypes.length > 0 ? (
                        loc.acceptedWasteTypes.slice(0, 3).map(({ wasteType }) => (
                          <span
                            key={wasteType}
                            className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.5 rounded-md font-medium"
                          >
                            {WASTE_LABEL[wasteType]}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                      {loc.acceptedWasteTypes && loc.acceptedWasteTypes.length > 3 && (
                        <span className="text-[10px] text-slate-400">
                          +{loc.acceptedWasteTypes.length - 3}
                        </span>
                      )}
                    </div>
                  ),
                },
                {
                  header: 'Khả năng',
                  render: (loc) => (
                    <div className="flex flex-col gap-1 items-start">
                      {loc.capabilities && loc.capabilities.length > 0 ? (
                        loc.capabilities.map((cap) => {
                          const capStr = typeof cap === 'string' ? cap : (cap as { capability: LocationCapabilityType }).capability;
                          return (
                            <Badge
                              key={capStr}
                              label={CAPABILITY_LABEL[capStr as LocationCapabilityType]}
                              className={capStr === 'COLLECTION' ? 'bg-teal-100 text-teal-700' : 'bg-purple-100 text-purple-700'}
                            />
                          );
                        })
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </div>
                  ),
                },
                {
                  header: 'Trạng thái',
                  render: (loc) => (
                    <Badge label={STATUS_LABEL[loc.status]} className={STATUS_COLOR[loc.status]} />
                  ),
                },
                {
                  header: 'Thao tác',
                  className: 'text-right',
                  render: (loc) => (
                    <div className="flex items-center gap-1.5 justify-end">
                      <button
                        onClick={() => setDetailTarget(loc)}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Chi tiết
                      </button>
                      <button
                        onClick={() => openEdit(loc)}
                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100 rounded-lg cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Sửa
                      </button>
                    </div>
                  ),
                },
              ]}
            />
          )}
        </div>
      )}

      {/* ── Transactions Tab ── */}
      {activeTab === 'transactions' && <LocationTransactionsPanel />}

      {/* ── Modals / Panels ── */}
      {showForm && (
        <LocationFormModal
          editTarget={editTarget}
          onClose={closeForm}
        />
      )}

      {detailTarget && (
        <LocationDetailPanel
          location={detailTarget}
          onClose={() => setDetailTarget(null)}
          onEdit={() => openEdit(detailTarget)}
        />
      )}
    </div>
  );
};
