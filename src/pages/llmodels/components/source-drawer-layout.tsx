import { ColumnWrapper } from '@gpustack/core-ui';
import type { ReactNode } from 'react';
import styled from 'styled-components';
import Separator from './separator';

export const sourceDrawerWidth = 'calc(100vw - 220px)';

export const sourceDrawerFooterStyle = {
  padding: '16px 24px 8px',
  display: 'flex',
  justifyContent: 'flex-end'
};

const Container = styled.div`
  display: flex;
  height: 100%;

  @media (max-width: 991px) {
    flex-direction: column;
    height: auto;
  }
`;

const BrowserColumn = styled.div`
  display: flex;
  flex: 1;
  min-width: 0;
  max-width: 33.33%;

  @media (max-width: 991px) {
    flex: auto;
    max-width: none;
    max-height: 460px;
    border-bottom: 1px solid var(--ant-color-split);

    > .separator {
      display: none;
    }
  }
`;

const ConfigurationColumn = styled.div`
  display: flex;
  flex: 1;
  min-width: 0;
`;

export default function SourceDrawerLayout({
  search,
  details,
  configuration,
  footer
}: {
  search?: ReactNode;
  details?: ReactNode;
  configuration: ReactNode;
  footer: ReactNode;
}) {
  return (
    <Container>
      {search && (
        <BrowserColumn>
          {search}
          <Separator />
        </BrowserColumn>
      )}
      {details && (
        <BrowserColumn>
          <ColumnWrapper styles={{ container: { padding: 0 } }}>
            {details}
          </ColumnWrapper>
          <Separator />
        </BrowserColumn>
      )}
      <ConfigurationColumn>
        <ColumnWrapper
          styles={{ container: { paddingBlock: 0 } }}
          footer={footer}
        >
          {configuration}
        </ColumnWrapper>
      </ConfigurationColumn>
    </Container>
  );
}
