import { useAppSelector, selectSession } from '../../store/session';
import { apiErrorMessage } from '../../api/api';
import { useTranslation } from 'react-i18next';
import './login.css';
import { Link } from 'react-router-dom';
import { useLogin } from './useLogin';

const Login = () => {
  const { logoutFailed } = useAppSelector(selectSession);
  const { t } = useTranslation();
  const { register, errors, show, showPass, onSubmit, mutation } = useLogin();

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit}>
        <div className="logo">Adl 5:8</div>

        <div className="auth-head">
          <h1>{t('login')}</h1>
          <Link to="/register">{t('noAccount')}</Link>
        </div>

        {logoutFailed && <p role="alert">{t('logoutWarning')}</p>}
        <label>{t('username')}</label>
        <input placeholder={t('username')} {...register('username')} />
        {errors.username && <p className="field-error">{t('required')}</p>}

        <label>{t('password')}</label>
        <div className="password">
          <input
            type={show ? 'text' : 'password'}
            placeholder={t('password')}
            {...register('password')}
          />
          <button type="button" className="eye" onClick={showPass}>
            {show ? t('hide') : t('show')}
          </button>
        </div>
        {errors.password && <p className="field-error">{t('required')}</p>}

        <div className="forgot">
          <a href="#">{t('forgot')}</a>
        </div>

        {mutation.isError && <p className="error">{apiErrorMessage(mutation.error)}</p>}

        <button type="submit" className="login-btn" disabled={mutation.isPending}>
          {mutation.isPending ? t('loading') : t('login')}
        </button>
      </form>
    </div>
  );
};

export default Login;
