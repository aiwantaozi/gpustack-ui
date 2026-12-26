import { useIntl } from '@umijs/max';
import { Alert, Button } from 'antd';
import React, { useState } from 'react';

/** Says that someone else saved first. What was typed stays until reloaded. */
const EditConflictNotice: React.FC<{
  onReload?: () => void | Promise<void>;
}> = ({ onReload }) => {
  const intl = useIntl();
  const [reloading, setReloading] = useState(false);

  const handleReload = async () => {
    if (reloading) return;
    setReloading(true);
    try {
      await onReload?.();
    } catch {
      // The request handler has told already; the notice stays to try again.
    } finally {
      setReloading(false);
    }
  };

  return (
    <Alert
      showIcon
      type="warning"
      title={intl.formatMessage({ id: 'models.form.update.conflict.title' })}
      description={intl.formatMessage({
        id: 'models.form.update.conflict.tips'
      })}
      action={
        <Button size="small" loading={reloading} onClick={handleReload}>
          {intl.formatMessage({ id: 'models.form.update.conflict.reload' })}
        </Button>
      }
      style={{ margin: '0 24px 12px' }}
    />
  );
};

export default EditConflictNotice;
