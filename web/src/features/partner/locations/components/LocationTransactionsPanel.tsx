import React, { useState, useMemo } from 'react';
import { Search, RefreshCw, XCircle } from 'lucide-react';
import { useGetTransactions } from '../services/use-get-transactions';
import {
  WASTE_LABEL,
  TX_STATUS_LABEL,
  TX_STATUS_COLOR,
} from '../services/constants';
import type { WasteType } from '../services/types';
import { Badge, DataTable } from '../../../../shared/components';

export const LocationTransactionsPanel: React.FC = () => {
  const { data: transactions = [], isLoading, refetch } = useGetTransactions();

  const [searchTx, setSearchTx] = useState('');
  const [txTab, setTxTab] = useState<'ALL' | 'PENDING' | 'VERIFIED' | 'REJECTED'>('PENDING');

  const filtered = useMemo(() => {
    return transactions
      .filter((t) => txTab === 'ALL' || t.status === txTab)
      .filter((t) => {
        const q = searchTx.toLowerCase();
        return (
          (t.user?.fullName ?? t.user?.displayName ?? '').toLowerCase().includes(q) ||
          (t.user?.email ?? '').toLowerCase().includes(q) ||
          (t.location?.name ?? '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
  }, [transactions, txTab, searchTx]);

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
          {(['PENDING', 'VERIFIED', 'REJECTED', 'ALL'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setTxTab(tab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-all ${txTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              {tab === 'ALL' ? 'Tất cả' : TX_STATUS_LABEL[tab]}
              {tab !== 'ALL' && (
                <span className="ml-1 text-[10px] font-bold">
                  ({transactions.filter((t) => t.status === tab).length})
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm tên người dùng, điểm thu..."
              value={searchTx}
              onChange={(e) => setSearchTx(e.target.value)}
              className="pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-100 transition-all w-56"
            />
          </div>
          <button
            onClick={() => refetch()}
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Table */}
      <DataTable
        data={filtered}
        isLoading={isLoading}
        loadingMessage="Đang tải giao dịch..."
        emptyIcon={<XCircle className="w-8 h-8" />}
        emptyTitle="Không có giao dịch nào"
        emptyClassName="py-16"
        columns={[
          {
            header: 'Người gửi',
            render: (tx) => (
              <>
                <p className="font-medium text-slate-900">{tx.user?.fullName ?? tx.user?.displayName ?? 'Ẩn danh'}</p>
                <p className="text-xs text-slate-400">{tx.user?.email ?? ''}</p>
              </>
            ),
          },
          {
            header: 'Điểm thu gom',
            render: (tx) => (
              <>
                <p className="text-slate-700">{tx.location?.name ?? '—'}</p>
                <p className="text-xs text-slate-400 truncate max-w-[160px]">{tx.location?.address ?? ''}</p>
              </>
            ),
          },
          {
            header: 'Rác / Khối lượng',
            render: (tx) => (
              <>
                <p className="font-medium">{tx.acceptedWasteType?.wasteType ? WASTE_LABEL[tx.acceptedWasteType.wasteType as WasteType] : 'Chưa phân loại'}</p>
                {tx.quantityValue != null && (
                  <p className="text-xs text-slate-400">
                    {tx.quantityValue} {tx.quantityUnit}
                  </p>
                )}
              </>
            ),
          },
          {
            header: 'Khoảng cách',
            className: 'text-xs text-slate-500',
            render: (tx) => tx.distanceKm != null ? `${tx.distanceKm.toFixed(2)} km` : '—',
          },
          {
            header: 'Điểm thưởng',
            render: (tx) => tx.status === 'VERIFIED' && tx.pointsAwarded != null ? (
              <span className="font-bold text-emerald-600">+{tx.pointsAwarded}</span>
            ) : tx.status === 'REJECTED' ? (
              <span className="text-xs text-rose-500 italic">{tx.rejectionReason ?? 'Từ chối'}</span>
            ) : '—',
          },
          {
            header: 'Trạng thái',
            render: (tx) => (
              <Badge label={TX_STATUS_LABEL[tx.status]} className={TX_STATUS_COLOR[tx.status]} />
            ),
          },
        ]}
      />
    </div>
  );
};
