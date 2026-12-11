import { memo } from 'react';

interface Props {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
}

function Pagination({ page, pages, total, pageSize, canPrev, canNext, onPrev, onNext }: Props) {
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="sw-pager">
      <span className="text-muted small">
        Showing {from}–{to} of {total}
      </span>
      <div className="d-flex align-items-center gap-2">
        <button className="btn btn-outline-secondary btn-sm" onClick={onPrev} disabled={!canPrev}>
          Previous
        </button>
        <span className="small px-1">
          Page {page} of {pages}
        </span>
        <button className="btn btn-outline-secondary btn-sm" onClick={onNext} disabled={!canNext}>
          Next
        </button>
      </div>
    </div>
  );
}

export default memo(Pagination);
