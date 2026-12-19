import { useQueryClient } from '@tanstack/react-query';
import { usersQuery, keys } from '../api/queries';
import { getDebts } from '../api/requests';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import { getUser } from '../api/requests';
import { apiErrorMessage } from '../api/api';
import { useDebtModal } from './useDebtModal';
import './layout.css';

const menu = ['dashboard', 'debts', 'archive', 'contacts', 'folders', 'users'];

const Layout = () => {
  const client = useQueryClient();
  function prefetch(page: string) {
    if (page === 'users') void client.prefetchQuery(usersQuery);
    if (page === 'debts' || page === 'archive')
      void client.prefetchQuery({ queryKey: keys.debts(), queryFn: getDebts });
  }
  const user = getUser();
  const {
    t,
    dialog,
    contacts,
    folders,
    register,
    errors,
    direction,
    mutation,
    changeDate,
    openBorrow,
    openLend,
    selectBorrow,
    selectLend,
    onClose,
    clickOutside,
    onSubmit,
  } = useDebtModal(Boolean(user));

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="layout">
      <aside className="sidebar">
        <p className="brand">ADL 5:8</p>
        <nav>
          {menu.map((elem) => (
            <NavLink
              onMouseEnter={() => prefetch(elem)}
              onFocus={() => prefetch(elem)}
              key={elem}
              to={`/${elem}`}
              className={() => 'nav'}
            >
              {t(elem)}
            </NavLink>
          ))}
        </nav>
        <Link to="/profile" className="me">
          <span className="avatar">{user.username[0]}</span>
          <span>{user.username}</span>
        </Link>
      </aside>

      <main className="main">
        <header className="header">
          <Link to="/profile" className="big-avatar">
            {user.username[0]}
          </Link>
        </header>

        <Outlet />

        <div className="fab">
          <button className="fab-label" onClick={openBorrow}>
            {t('iOwe')}
          </button>
          <button className="fab-label" onClick={openLend}>
            {t('owesMe')}
          </button>
          <button className="fab-plus" onClick={openLend}>
            {t('addDebt')}
          </button>
        </div>
        <dialog ref={dialog} className="debt-dialog" onClick={clickOutside}>
          <form className="modal" onSubmit={onSubmit}>
            <h2 className="modal-title">{t('addDebt')}</h2>

            <label>{t('personName')} *</label>
            <input list="people" placeholder={t('typeName')} {...register('name')} />
            <datalist id="people">
              {contacts.map((elem) => (
                <option key={elem.id} value={elem.name} />
              ))}
            </datalist>
            {errors.name && <p className="field-error">{t(errors.name.message)}</p>}

            <div className="row">
              <div className="col">
                <label>{t('amount')} *</label>
                <input type="number" placeholder={t('enterAmount')} {...register('amount')} />
                {errors.amount && <p className="field-error">{t('badAmount')}</p>}
              </div>
              <div className="col">
                <label>{t('type')} *</label>
                <div className="switch">
                  <button
                    type="button"
                    className="red"
                    aria-pressed={direction === 'i_owe_them'}
                    onClick={selectBorrow}
                  >
                    {t('iOwe')}
                  </button>
                  <button
                    type="button"
                    className="green"
                    aria-pressed={direction === 'they_owe_me'}
                    onClick={selectLend}
                  >
                    {t('owesMe')}
                  </button>
                </div>
              </div>
            </div>

            <label>{t('folder')}</label>
            <select {...register('folder')}>
              <option value="">{t('none')}</option>
              {folders.map((elem) => (
                <option key={elem.id} value={elem.id}>
                  {elem.name}
                </option>
              ))}
            </select>

            <label>{t('dueDate')}</label>
            <input
              type="date"
              min="0001-01-01"
              max="9999-12-31"
              {...register('date', { onChange: changeDate })}
            />
            {errors.date && <p className="field-error">{t('badDate')}</p>}

            <label>{t('description')}</label>
            <textarea placeholder={t('enterDescription')} {...register('description')} />

            {mutation.isError && <p className="field-error">{apiErrorMessage(mutation.error)}</p>}

            <div className="modal-actions">
              <button type="button" className="link" onClick={onClose}>
                {t('cancel')}
              </button>
              <button type="submit" className="btn" disabled={mutation.isPending}>
                {mutation.isPending ? t('loading') : t('save')}
              </button>
            </div>
          </form>
        </dialog>
      </main>
    </div>
  );
};

export default Layout;
