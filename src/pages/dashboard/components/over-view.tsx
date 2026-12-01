import { Link, useIntl } from '@umijs/max';
import { Card, Col, Row } from 'antd';
import React, { useContext } from 'react';
import { overviewConfigs } from '../config';
import { DashboardContext } from '../config/dashboard-context';
import '../styles/index.less';
import styles from './over-view.less';

const Overview: React.FC = () => {
  const intl = useIntl();
  const counts = useContext(DashboardContext).resource_counts;

  return (
    <div>
      <Row gutter={[20, 20]} className={styles.row}>
        {overviewConfigs.map(({ key, label, path }) => (
          <Col
            xs={{ flex: '100%' }}
            sm={{ flex: '50%' }}
            md={{ flex: '50%' }}
            lg={{ flex: '20%' }}
            xl={{ flex: '20%' }}
            key={key}
          >
            <Link className={styles.tileLink} to={path}>
              <Card variant="borderless" className={styles['card-body']}>
                <div className={styles.content}>
                  <div className={styles.label}>
                    {intl.formatMessage({ id: label })}
                  </div>
                  <div className={styles.value}>{counts?.[key] ?? '—'}</div>
                </div>
              </Card>
            </Link>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default Overview;
