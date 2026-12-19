import './users.css';
import { useUsers } from './useUsers';

const Users = () => renderUsers(useUsers());

const renderUsers = ({ t, search, list, isPending, searchText }) =>
  isPending ? (
    <h3 className="center">{t('loading')}</h3>
  ) : (
    <div className="page">
      <h1>{t('users')}</h1>

      <div className="card">
        <div className="search">
          <input placeholder={t('search')} value={search} onChange={searchText} />
        </div>

        <ul className="user-list">
          {list.map((elem) => (
            <li key={elem.id}>
              <span className="avatar" aria-hidden="true">
                {elem.username.charAt(0).toUpperCase()}
              </span>
              <div>
                <strong>{elem.username}</strong>
                <small className="muted">{elem.business_name}</small>
              </div>
              <span className="badge-green">{t('active')}</span>
            </li>
          ))}
        </ul>
        {list.length === 0 && <p className="empty">{t('empty')}</p>}
      </div>
    </div>
  );

export default Users;
