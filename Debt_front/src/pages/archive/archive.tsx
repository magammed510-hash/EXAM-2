import DebtControls from '../../components/DebtControls';
import { money } from '../../api/requests';
import { useDebtTable } from '../../components/useDebtTable';

const Archive = () => {
  const {
    t,
    controls,search,
    contact,
    folder,
    contacts,
    folders,
    list,
    isPending,
    searchText,
    changeContact,
    changeFolder,
    removeDebt,
    debtInfo,
  } = useDebtTable(true);

  return (
    <div className="page">
      <h1>{t('archive')}</h1>
<DebtControls {...controls}/>

      {isPending ? (
        <h3 className="center">{t('loading')}</h3>
      ) : (
        <div className="card">
          <div className="search">
            <input placeholder={t('search')} value={search} onChange={searchText} />
          </div>

          <div className="filters">
            <select value={contact} onChange={changeContact}>
              <option value="">{t('allContacts')}</option>
              {contacts.map((elem) => (
                <option key={elem.id} value={elem.id}>
                  {elem.name}
                </option>
              ))}
            </select>
            <select value={folder} onChange={changeFolder}>
              <option value="">{t('allFolders')}</option>
              {folders.map((elem) => (
                <option key={elem.id} value={elem.id}>
                  {elem.name}
                </option>
              ))}
            </select>
          </div>

          <table>
            <thead>
              <tr>
                <th>{t('fullName')}</th>
                <th>{t('amount')}</th>
                <th>{t('progress')}</th>
                <th>{t('description')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((elem) => {
                const { owedToMe, percent, details } = debtInfo(elem);
                return (
                  <tr key={elem.id}>
                    <td>
                      <div className="person">
                        <div>
                          <h4>
                            {elem.contact_name} <span className="badge">{t('closed')}</span>
                          </h4>
                          <p className="muted">{details}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <h4 className={owedToMe ? 'green-text' : 'red-text'}>
                        {owedToMe ? '+' : '-'}
                        {money(elem.amount - elem.paid)} <small>TJS</small>
                      </h4>
                      <p className="muted">
                        {t('total')}: {money(elem.amount)}
                      </p>
                    </td>
                    <td>
                      <div className="progress-top">
                        <span className="muted">
                          {money(elem.paid)} / {money(elem.amount)}
                        </span>
                        <span className={owedToMe ? 'green-text' : 'red-text'}>{percent}</span>
                      </div>
                      <div className="progress">
                        <div
                          className={owedToMe ? 'fill-green' : 'fill-red'}
                          style={{ width: percent }}
                        />
                      </div>
                    </td>
                    <td className="muted">{elem.description}</td>
                    <td>
                      <div className="actions">
                        <button className="danger" onClick={() => removeDebt(elem.id)}>
                          {t('delete')}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {list.length === 0 && <p className="empty">{t('empty')}</p>}
        </div>
      )}
    </div>
  );
};

export default Archive;
