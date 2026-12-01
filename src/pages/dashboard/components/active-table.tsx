import { activeModelsAtom } from '@/atoms/dashboard';
import { modelCategoriesMap } from '@/pages/llmodels/config';
import { convertFileSize } from '@/utils';
import { AutoTooltip, PageTools } from '@gpustack/core-ui';
import { Link, useIntl } from '@umijs/max';
import { Col, Row, Table, type TableColumnsType } from 'antd';
import { useSetAtom } from 'jotai';
import { useContext, useEffect } from 'react';
import { sectionHeadingStyle, sectionTitleStyle } from '../config';
import { DashboardContext } from '../config/dashboard-context';
import type { DashboardActiveModel } from '../config/types';
import styles from './active-table.module.less';

const NACategories = [
  modelCategoriesMap.llm,
  modelCategoriesMap.embedding,
  modelCategoriesMap.reranker
];

const ActiveTable = () => {
  const intl = useIntl();
  const data = useContext(DashboardContext).active_models || [];
  const setActiveModels = useSetAtom(activeModelsAtom);

  useEffect(() => {
    setActiveModels(data);
  }, [data, setActiveModels]);

  const modelColumns: TableColumnsType<DashboardActiveModel> = [
    {
      title: intl.formatMessage({ id: 'common.table.name' }),
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      render: (name: string, { id, provider_id, provider_name }) => {
        const label = provider_name ? `${provider_name}/${name}` : name;
        const hasDeploymentID =
          provider_id == null &&
          !provider_name &&
          id != null &&
          Number.isSafeInteger(id) &&
          id > 0;

        return (
          <AutoTooltip ghost title={label}>
            {hasDeploymentID ? (
              <Link
                className={styles.deploymentLink}
                to={`/models/deployments/detail?id=${id}`}
              >
                {label}
              </Link>
            ) : (
              <span className="text-primary">{label}</span>
            )}
          </AutoTooltip>
        );
      }
    },
    {
      title: intl.formatMessage({ id: 'dashboard.allocatevram' }),
      dataIndex: 'resource_claim.memory',
      key: 'vram',
      ellipsis: true,
      render: (_, record) => {
        return (
          <>
            {record.provider_name ? (
              <span>N/A</span>
            ) : (
              <AutoTooltip ghost>
                {convertFileSize(record.resource_claim?.vram || 0)} /{' '}
                {convertFileSize(record.resource_claim?.ram || 0)}
              </AutoTooltip>
            )}
          </>
        );
      }
    },
    {
      title: intl.formatMessage({ id: 'models.form.replicas' }),
      dataIndex: 'instance_count',
      key: 'instance_count',
      render(count: number, record) {
        if (record.provider_name) {
          return <span>N/A</span>;
        }
        return count;
      }
    },
    {
      title: intl.formatMessage({ id: 'dashboard.tokens' }),
      dataIndex: 'token_count',
      key: 'token_count',
      ellipsis: true,
      render: (count: number, record) => {
        const value =
          count ||
          (NACategories.includes(record.categories?.[0] ?? '') ? 0 : 'N/A');
        return (
          <AutoTooltip ghost>
            <span>{value}</span>
          </AutoTooltip>
        );
      }
    }
  ];

  const generateRowKey = (record: DashboardActiveModel) => {
    return record.provider_name
      ? `${record.provider_name}/${record.name}`
      : record.name;
  };

  return (
    <Row gutter={[20, 0]}>
      <Col xs={24} sm={24} md={24} lg={24} xl={24}>
        <PageTools
          style={sectionHeadingStyle}
          left={
            <span style={sectionTitleStyle}>
              {intl.formatMessage({ id: 'dashboard.activeDeployments' })}
            </span>
          }
          right={false}
        />
        <div style={{ marginTop: 16 }}>
          <Table
            columns={modelColumns}
            dataSource={data}
            pagination={false}
            rowKey={generateRowKey}
          />
        </div>
      </Col>
    </Row>
  );
};

export default ActiveTable;
