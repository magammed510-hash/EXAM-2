import { useTranslation } from 'react-i18next';
import { apiErrorMessage } from '../api/api';

export default function DebtControls({ page, pages, update, error }) {
  const { t } = useTranslation();
  return (
    <>
      {pages > 1 && (
        <div className="debt-pages">
          <button disabled={page === 1} onClick={() => update('page', String(page - 1))}>
            ‹
          </button>
          <span>
            {t('page')} {page} / {pages}
          </span>
          <button disabled={page === pages} onClick={() => update('page', String(page + 1))}>
            ›
          </button>
        </div>
      )}
      {error && <p role="alert">{apiErrorMessage(error)}</p>}
    </>
  );
}
