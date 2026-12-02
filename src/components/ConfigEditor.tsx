import React, { ChangeEvent } from 'react';
import { InlineField, Input, SecretInput } from '@grafana/ui';
import { DataSourcePluginOptionsEditorProps } from '@grafana/data';
import { LFDataSourceOptions, LFSecureJsonData } from '../types';

interface Props extends DataSourcePluginOptionsEditorProps<LFDataSourceOptions, LFSecureJsonData> {}

const LABEL_WIDTH = 12;
const INPUT_WIDTH = 40;

export function ConfigEditor(props: Props) {
  const { onOptionsChange, options } = props;
  const { jsonData, secureJsonFields } = options;
  const secureJsonData = options.secureJsonData || {};

  const onJsonDataChange =
    (key: 'url' | 'user' | 'password') => (event: ChangeEvent<HTMLInputElement>) => {
      onOptionsChange({ ...options, jsonData: { ...jsonData, [key]: event.target.value } });
    };

  // Secure field (only sent to the backend)
  const onAPIKeyChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({
      ...options,
      secureJsonData: {
        apiKey: event.target.value,
      },
    });
  };

  const onResetAPIKey = () => {
    onOptionsChange({
      ...options,
      secureJsonFields: {
        ...options.secureJsonFields,
        apiKey: false,
      },
      secureJsonData: {
        ...options.secureJsonData,
        apiKey: '',
      },
    });
  };

  return (
    <>
      <InlineField label="URL" labelWidth={LABEL_WIDTH}>
        <Input
          id="config-editor-url"
          width={INPUT_WIDTH}
          onChange={onJsonDataChange('url')}
          value={jsonData.url || ''}
          placeholder="URL of LinkedFactory"
        />
      </InlineField>
      <InlineField label="User" labelWidth={LABEL_WIDTH}>
        <Input
          id="config-editor-user"
          width={INPUT_WIDTH}
          onChange={onJsonDataChange('user')}
          value={jsonData.user || ''}
          placeholder="Basic user"
        />
      </InlineField>
      <InlineField label="Password" labelWidth={LABEL_WIDTH}>
        <Input
          id="config-editor-password"
          width={INPUT_WIDTH}
          onChange={onJsonDataChange('password')}
          value={jsonData.password || ''}
          placeholder="Basic password"
        />
      </InlineField>
      <InlineField label="API Key" labelWidth={LABEL_WIDTH}>
        <SecretInput
          id="config-editor-api-key"
          width={INPUT_WIDTH}
          isConfigured={Boolean(secureJsonFields?.apiKey)}
          value={secureJsonData.apiKey || ''}
          placeholder="secure json field (backend only)"
          onReset={onResetAPIKey}
          onChange={onAPIKeyChange}
        />
      </InlineField>
    </>
  );
}
