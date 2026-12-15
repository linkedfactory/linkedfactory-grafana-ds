import React, { ChangeEvent } from 'react';
import { InlineField, InlineSwitch, Input, SecretInput } from '@grafana/ui';
import { DataSourcePluginOptionsEditorProps } from '@grafana/data';
import { LFDataSourceOptions, LFSecureJsonData, resolveEndpoints } from '../types';

interface Props extends DataSourcePluginOptionsEditorProps<LFDataSourceOptions, LFSecureJsonData> {}

const LABEL_WIDTH = 20;
const INPUT_WIDTH = 40;

export function ConfigEditor(props: Props) {
  const { onOptionsChange, options } = props;
  const { jsonData, secureJsonFields } = options;
  const secureJsonData = options.secureJsonData || {};

  const onJsonDataChange =
    (key: 'url' | 'kvinUrl' | 'sparqlUrl' | 'user' | 'password') => (event: ChangeEvent<HTMLInputElement>) => {
      onOptionsChange({ ...options, jsonData: { ...jsonData, [key]: event.target.value } });
    };

  const onSeparateEndpointsChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({ ...options, jsonData: { ...jsonData, separateEndpoints: event.currentTarget.checked } });
  };

  const onSparqlEnabledChange = (event: ChangeEvent<HTMLInputElement>) => {
    onOptionsChange({ ...options, jsonData: { ...jsonData, sparqlDisabled: !event.currentTarget.checked } });
  };

  // endpoints derived from the base URL, shown as placeholders for the separate endpoints
  const derivedEndpoints = resolveEndpoints({ ...jsonData, separateEndpoints: false, sparqlDisabled: false });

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
      <InlineField
        label="URL"
        labelWidth={LABEL_WIDTH}
        tooltip="Base URL of the LinkedFactory Pod. KVIN is accessed at <URL>/kvin and SPARQL at <URL>/sparql."
      >
        <Input
          id="config-editor-url"
          width={INPUT_WIDTH}
          onChange={onJsonDataChange('url')}
          value={jsonData.url || ''}
          placeholder="URL of LinkedFactory"
        />
      </InlineField>
      <InlineField
        label="SPARQL"
        labelWidth={LABEL_WIDTH}
        tooltip="Disable for systems that only provide a KVIN-compatible API."
      >
        <InlineSwitch
          id="config-editor-sparql-enabled"
          value={!jsonData.sparqlDisabled}
          onChange={onSparqlEnabledChange}
        />
      </InlineField>
      <InlineField
        label="Separate endpoints"
        labelWidth={LABEL_WIDTH}
        tooltip="Configure the KVIN and SPARQL endpoints individually. Empty fields fall back to the base URL."
      >
        <InlineSwitch
          id="config-editor-separate-endpoints"
          value={jsonData.separateEndpoints || false}
          onChange={onSeparateEndpointsChange}
        />
      </InlineField>
      {jsonData.separateEndpoints && (
        <>
          <InlineField label="KVIN endpoint" labelWidth={LABEL_WIDTH}>
            <Input
              id="config-editor-kvin-url"
              width={INPUT_WIDTH}
              onChange={onJsonDataChange('kvinUrl')}
              value={jsonData.kvinUrl || ''}
              placeholder={derivedEndpoints.kvin || 'URL of KVIN endpoint'}
            />
          </InlineField>
          {!jsonData.sparqlDisabled && (
            <InlineField label="SPARQL endpoint" labelWidth={LABEL_WIDTH}>
              <Input
                id="config-editor-sparql-url"
                width={INPUT_WIDTH}
                onChange={onJsonDataChange('sparqlUrl')}
                value={jsonData.sparqlUrl || ''}
                placeholder={derivedEndpoints.sparql || 'URL of SPARQL endpoint'}
              />
            </InlineField>
          )}
        </>
      )}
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
