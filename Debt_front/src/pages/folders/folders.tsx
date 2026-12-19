import { money } from '../../api/requests';
import './folders.css';
import { useFolders, useFolderDetails } from './useFolders';

const Folders = () => {
  const {
    t,
    open,
    debts,
    folderList,
    sumFolder,
    register,
    formState,
    add,
    openForm,
    closeForm,
    clickOutside,
    onSubmit,
    removeFolder,
  } = useFolders();
  const { dialog, selected, list, openDetails, closeDetails } = useFolderDetails(debts);

  return (
    <div className="page">
      <div className="page-head">
        <h1>{t('folders')}</h1>
        <button className="btn" onClick={openForm}>
          {t('addFolder')}
        </button>
      </div>

      <div className="folders">
        {folderList.map((elem) => {
          const owesMe = sumFolder(elem.id, 'they_owe_me');
          const iOwe = sumFolder(elem.id, 'i_owe_them');
          return (
            <div key={elem.id} className="folder">
              <button className="open-folder" title={elem.name} onClick={() => openDetails(elem)} />
              <div className="folder-head">
                <h3>{elem.name}</h3>
                {elem.id && (
                  <button className="danger" onClick={() => removeFolder(elem.id)}>
                    {t('delete')}
                  </button>
                )}
              </div>
              <div className="folder-row">
                {t('netTotal')}
                <span className="green-text">{money(owesMe - iOwe)} TJS</span>
              </div>
              <div className="folder-row">
                {t('owesMe')}
                <span className="green-text">+{money(owesMe)} TJS</span>
              </div>
              <div className="folder-row">
                {t('iOwe')}
                <span className="red-text">-{money(iOwe)} TJS</span>
              </div>
            </div>
          );
        })}
      </div>

      <dialog className="payment-dialog" ref={dialog} title={selected.name}>
        <div className="small-modal">
          <div className="folder-head">
            <h3>{selected.name}</h3>
            <button className="small" title={t('cancel')} onClick={closeDetails}>
              ×
            </button>
          </div>
          {list.length === 0 && <p className="muted">{t('empty')}</p>}
          {list.map((elem) => {
            const lent = elem.direction === 'they_owe_me';
            return (
              <div className="folder-debt" key={elem.id}>
                <strong>{elem.contact_name}</strong>
                <div className="folder-row">
                  {lent ? t('lent') : t('borrowed')}
                  <span className={lent ? 'green-text' : 'red-text'}>{money(elem.amount)} TJS</span>
                </div>
                <div className="folder-row">
                  {lent ? t('owesMe') : t('iOwe')}
                  <span>{money(elem.amount - elem.paid)} TJS</span>
                </div>
              </div>
            );
          })}
        </div>
      </dialog>

      {open && (
        <div className="overlay" onClick={clickOutside}>
          <form className="small-modal" onSubmit={onSubmit}>
            <h2 className="modal-title">{t('addFolder')}</h2>
            <label>{t('folderName')} *</label>
            <input placeholder={t('folderName')} {...register('name')} />
            {formState.errors.name && <p className="field-error">{t('required')}</p>}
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

export default Folders;
