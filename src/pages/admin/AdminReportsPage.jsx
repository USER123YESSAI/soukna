import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reportService, REPORT_REASONS } from '../../services/reportService';
import { getErrorMessage } from '../../services/api';
import PageHeader from '../../components/ui/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import toast from 'react-hot-toast';
import { Check, X, ExternalLink, Flag } from 'lucide-react';

const STATUS_TABS = [
  { value: 'open', label: 'Ouverts' },
  { value: 'resolved', label: 'Traités' },
  { value: 'dismissed', label: 'Rejetés' },
  { value: '', label: 'Tous' },
];

const REASON_LABELS = Object.fromEntries(
  REPORT_REASONS.map((r) => [r.value, r.label])
);

const STATUS_META = {
  open: {
    label: 'Ouvert',
    bg: 'var(--status-danger-bg)',
    fg: 'var(--status-danger-fg)',
    border: 'var(--status-danger-border)',
  },
  resolved: {
    label: 'Traité',
    bg: 'var(--status-success-bg)',
    fg: 'var(--status-success-fg)',
    border: 'var(--status-success-border)',
  },
  dismissed: {
    label: 'Rejeté',
    bg: 'var(--surface-alt)',
    fg: 'var(--fg-muted)',
    border: 'var(--border-color)',
  },
};

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [statusFilter, setStatusFilter] = useState('open');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 20 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await reportService.getAdminReports(params);
      setReports(data.data || []);
      setPagination(data.pagination || null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (reportId, nextStatus) => {
    setUpdatingId(reportId);
    try {
      await reportService.updateAdminReport(reportId, nextStatus);
      toast.success(
        nextStatus === 'resolved'
          ? 'Signalement marqué comme traité'
          : 'Signalement rejeté'
      );
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Signalements"
        subtitle="Vérifiez les annonces signalées par la communauté et agissez rapidement"
      />

      <div
        role="group"
        aria-label="Filtrer par statut"
        className="flex flex-wrap gap-2"
      >
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value || 'all'}
              type="button"
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
              aria-pressed={active}
              className="rounded-full px-4 py-2 text-xs font-semibold border cursor-pointer transition-colors"
              style={{
                background: active ? 'var(--pill-bg)' : 'var(--surface)',
                color: active ? 'var(--pill-fg)' : 'var(--fg)',
                borderColor: active ? 'var(--pill-bg)' : 'var(--border-color)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      ) : reports.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            title="Aucun signalement"
            description="Aucune annonce signalée ne correspond à ce filtre."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => {
            const meta = STATUS_META[report.status] || STATUS_META.open;
            return (
              <Card key={report.id} className="p-5">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    {report.product?.image ? (
                      <img
                        src={report.product.image}
                        alt={report.product.title}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border"
                        style={{ borderColor: 'var(--border-color)' }}
                      />
                    ) : (
                      <div
                        className="w-16 h-16 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          background: 'var(--surface-alt)',
                          color: 'var(--fg-muted)',
                        }}
                      >
                        <Flag size={18} aria-hidden="true" />
                      </div>
                    )}

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border"
                          style={{
                            background: meta.bg,
                            color: meta.fg,
                            borderColor: meta.border,
                          }}
                        >
                          {meta.label}
                        </span>
                        <span
                          className="text-xs font-semibold"
                          style={{ color: 'var(--fg)' }}
                        >
                          {REASON_LABELS[report.reason] || report.reason}
                        </span>
                      </div>

                      <div className="text-sm font-bold truncate" style={{ color: 'var(--fg)' }}>
                        {report.product ? (
                          <Link
                            to={`/admin/catalogue/${report.product.id}`}
                            className="hover:underline underline-offset-4"
                            style={{ color: 'var(--fg)' }}
                          >
                            {report.product.title}
                          </Link>
                        ) : (
                          'Produit supprimé'
                        )}
                      </div>

                      <p className="text-xs m-0" style={{ color: 'var(--fg-muted)' }}>
                        Vendeur : <strong>{report.product?.seller?.name || '—'}</strong>
                        {report.product?.seller?.city ? ` (${report.product.seller.city})` : ''}
                        {' · '}
                        Signalé par : <strong>{report.reporter?.name || 'Utilisateur'}</strong>
                      </p>

                      {report.details && (
                        <p
                          className="text-xs m-0 rounded-xl px-3 py-2 mt-2"
                          style={{
                            background: 'var(--surface-alt)',
                            color: 'var(--fg)',
                            border: '1px solid var(--border-color)',
                          }}
                        >
                          {report.details}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {report.product && (
                      <Button
                        variant="secondary"
                        size="sm"
                        to={`/admin/catalogue/${report.product.id}`}
                        iconLeft={<ExternalLink size={14} />}
                      >
                        Voir
                      </Button>
                    )}
                    {report.status === 'open' && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          loading={updatingId === report.id}
                          onClick={() => handleUpdate(report.id, 'resolved')}
                          iconLeft={<Check size={14} />}
                        >
                          Traité
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          loading={updatingId === report.id}
                          onClick={() => handleUpdate(report.id, 'dismissed')}
                          iconLeft={<X size={14} />}
                        >
                          Rejeter
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
