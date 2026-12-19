import { Link, Navigate } from 'react-router-dom';
import './profile.css';
import { useProfile } from './useProfile';

const Profile = () => {
  const { signingOut, t, i18n, user, dark, langs, changeTheme, changeLang, exitAccount } =
    useProfile();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="page">
      <h1>{t('profile')}</h1>

      <div className="profile-top">
        <span className="profile-avatar">{user.username[0]}</span>
        <h3>{user.username}</h3>
        <p className="muted">{user.business_name}</p>
      </div>

      <Link to="/users" className="profile-link">
        <div>
          <h4>{t('users')}</h4>
          <p className="muted">{t('manageUsers')}</p>
        </div>
      </Link>

      <Link to="/contacts" className="profile-link">
        <div>
          <h4>{t('contacts')}</h4>
          <p className="muted">{t('viewContacts')}</p>
        </div>
      </Link>

      <div className="card">
        <h4 className="card-title">{t('settings')}</h4>
        <div className="setting">
          {t('darkMode')}
          <button className="toggle" aria-pressed={dark} onClick={changeTheme} />
        </div>
        <div className="setting">{t('language')}</div>
        <div className="langs">
          {langs.map((elem) => (
            <button
              key={elem.code}
              className="lang"
              aria-pressed={i18n.language === elem.code}
              onClick={() => changeLang(elem.code)}
            >
              {elem.label}
            </button>
          ))}
        </div>
      </div>

      <button disabled={signingOut} className="logout" onClick={exitAccount}>
        {t('logout')}
      </button>
    </div>
  );
};

export default Profile;
