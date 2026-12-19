import './users.css';
import { useUsers } from './useUsers';

const Users = () => {
  const {
    t,
    search,
    list,
    isPending,
    searchText,
    sort,
    toggleSort,
    more,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    error,
    retry,
    loading,
  } = useUsers();

  if (error)
    return (
      <div role="alert">
        {t('loadFailed')} <button onClick={() => retry()}>{t('retry')}</button>
      </div>
    );
  if (isPending) return <h3 className="center">{t('loading')}</h3>;

  return (
    <div className="page">
      <h1>{t('users')}</h1>

      <div className="card">
        <div className="search">
          <input placeholder={t('search')} value={search} onChange={searchText} />
        </div>

        <button className="link" onClick={toggleSort}>
          {t('username')} {sort === 'desc' ? '↓' : '↑'}
        </button>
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
        {hasNextPage && (
          <button
            className="link"
            ref={more}
            disabled={isFetchingNextPage}
            onClick={() => fetchNextPage()}
          >
            {t('more')}
          </button>
        )}
        {loading && <p>{t('loading')}</p>}
        {!loading && list.length === 0 && <p className="empty">{t('empty')}</p>}
      </div>
    </div>
  );
};

export default Users;
