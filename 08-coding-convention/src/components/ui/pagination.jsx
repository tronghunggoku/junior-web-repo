import { Button } from './button.jsx';

export function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Phân trang">
      <Button disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
        Trước
      </Button>
      <span className="pagination__status" aria-live="polite">
        Trang {currentPage}/{totalPages}
      </span>
      <Button disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>
        Sau
      </Button>
    </nav>
  );
}
