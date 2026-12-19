import { money } from '../../api/requests';
import { useContacts } from './useContacts';

const Contacts = () => {
  const {
    t,
    search,
    open,
    folders,
    register,
    formState,
    add,
    list,
    netTotal,
    searchText,
    openForm,
    closeForm,
    clickOutside,
    onSubmit,
    removeContact,
  } = useContacts();

  return (
    <div className="page">
      <div className="page-head">
        <h1>{t('contacts')}</h1>
        <button className="btn" onClick={openForm}>
          {t('addContact')}
        </button>
      </div>

      <div className="card">
        <div className="search">
          <input placeholder={t('search')} value={search} onChange={searchText} />
        </div>

        <table>
          <thead>
            <tr>
              <th>{t('fullName')}</th>
              <th>{t('phone')}</th>
              <th>{t('netTotal')}</th>
              <th>{t('notes')}</th>
              <th>{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {list.map((elem) => (
              <tr key={elem.id}>
                <td>{elem.name}</td>
                <td>{elem.phone}</td>
                <td>
                  {money(netTotal(elem.id))} <small>TJS</small>
                </td>
                <td>{elem.note}</td>
                <td>
                  <button className="danger" onClick={() => removeContact(elem.id)}>
                    {t('delete')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="empty">{t('empty')}</p>}
      </div>

      {open && (
        <div className="overlay" onClick={clickOutside}>
          <form className="modal" onSubmit={onSubmit}>
            <h2 className="modal-title">{t('addContact')}</h2>

            <label>{t('name')} *</label>
            <input placeholder={t('name')} {...register('name')} />
            {formState.errors.name && <p className="field-error">{t('required')}</p>}

            <label>{t('phone')}</label>
            <input placeholder="+992" {...register('phone')} />

            <label>{t('folder')}</label>
            <select {...register('folder')}>
              <option value="">{t('none')}</option>
              {folders.map((elem) => (
                <option key={elem.id} value={elem.id}>
                  {elem.name}
                </option>
              ))}
            </select>

            <label>{t('notes')}</label>
            <textarea {...register('note')} />

            <div className="modal-actions">
              <button type="button" className="link" onClick={closeForm}>
                {t('cancel')}
              </button>
              <button type="submit" className="btn" disabled={add.isPending}>
                {t('save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Contacts;
