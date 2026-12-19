import { apiErrorMessage } from '../../api/api';
import { useTranslation } from 'react-i18next';
import '../login/login.css';
import { Link } from 'react-router-dom';
import { useRegister } from './useRegister';

const Register = () => {
  const { t } = useTranslation();
  const { register, errors, show, showPass, onSubmit, mutation, bar } = useRegister();

  return (
    <div className="auth-page">
      <form autoComplete="off" className="auth-card" onSubmit={onSubmit}>
        <div className="logo">Adl 5:8</div>

        <div className="auth-head">
          <h1>{t('signup')}</h1>
          <Link to="/login">{t('haveAccount')}</Link>
        </div>

        <label>{t('businessName')}*</label>
        <input autoComplete="off" placeholder="My Great Business" {...register('business_name')} />
        {errors.business_name && <p className="field-error">{t('required')}</p>}

        <label>{t('username')}*</label>
        <input autoComplete="off" placeholder={t('username')} {...register('username')} />
        {errors.username && <p className="field-error">{t('required')}</p>}

        <label>{t('email')}*</label>
        <input autoComplete="off" placeholder={t('email')} {...register('email')} />
        {errors.email && <p className="field-error">{t('badEmail')}</p>}

        <label>{t('password')}*</label>
        <div className="password">
          <input
            autoComplete="new-password"
            type={show ? 'text' : 'password'}
            placeholder={t('password')}
            {...register('password')}
          />
          <button type="button" className="eye" onClick={showPass}>
            {show ? t('hide') : t('show')}
          </button>
        </div>
        {errors.password && <p className="field-error">{t('minPassword')}</p>}

        <div className="strength">
          <div className="bar">
            <div style={{ width: bar.width, background: bar.color }} />
          </div>
          {bar.label}
        </div>

        <p className="terms">{t('terms')}</p>

        {mutation.isError && <p className="error">{apiErrorMessage(mutation.error)}</p>}

        <button type="submit" className="login-btn" disabled={mutation.isPending}>
          {mutation.isPending ? t('loading') : t('create')}
        </button>
      </form>
    </div>
  );
};

export default Register;
