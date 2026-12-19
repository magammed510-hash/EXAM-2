import { money } from '../../api/requests';
import { useCards } from '../../components/useCards';
import './dashboard.css';
import { useDashboard, paymentInfo } from './useDashboard';

const Dashboard = () => {
  const { t, user, summary, year, months } = useDashboard();
  const totals = useCards();

  return (
    <div className="page">
      <h1>
        {t('welcome')}, {user.username}!
      </h1>

      {totals && (
        <div className="cards">
          <div className="stat">
            <div className="stat-text">
              <p>{t('netTotal')}</p>
              <h3 className="orange-text">
                {money(totals.owesMe - totals.iOwe)} <small>TJS</small>
              </h3>
            </div>
          </div>
          <div className="stat">
            <div className="stat-text">
              <p>{t('owesMe')}</p>
              <h3 className="green-text">
                {money(totals.owesMe)} <small>TJS</small>
              </h3>
            </div>
          </div>
          <div className="stat">
            <div className="stat-text">
              <p>{t('iOwe')}</p>
              <h3 className="red-text">
                {money(totals.iOwe)} <small>TJS</small>
              </h3>
            </div>
          </div>
        </div>
      )}

      <div className="dash">
        <div className="card">
          <div className="card-head">
            <h4 className="card-title">{t('monthly')}</h4>
            <span className="muted">{year}</span>
          </div>
          <div className="legend">
            <span className="green-dot" /> {t('lent')}
            <span className="red-dot" /> {t('borrowed')}
          </div>
          <div className="chart">
            {['3k', '2k', '1k', '0k'].map((elem) => (
              <div className="chart-row" key={elem}>
                {elem}
                <div className="chart-line" />
              </div>
            ))}
            <div className="months">
              {months.map((elem) => (
                <span key={elem}>{elem}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <h4 className="card-title">{t('recent')}</h4>
          {summary?.recent_payments.length === 0 && <p className="muted">{t('empty')}</p>}
          {summary?.recent_payments.map((elem) => {
            const { outgoing, color, sign, date } = paymentInfo(elem);
            return (
              <div key={elem.id} className="payment">
                <div className="grow">
                  <h4>{elem.contact_name}</h4>
                  <p className="muted">{date}</p>
                </div>
                <div className="right">
                  <h4 className={color + '-text'}>
                    {sign}
                    {money(elem.amount)}
                  </h4>
                  <span className={'badge-' + color}>
                    {outgoing ? t('outgoing') : t('incoming')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
