import { test, expect, AppConfigPage } from '@grafana/plugin-e2e';
//import { MyDataSourceOptions, MySecureJsonData } from '../src/types';

test('"Save & test" should be successful when configuration is valid', async ({
  createDataSourceConfigPage,
  readProvisionedDataSource,
  page,
}) => {
  const ds = await readProvisionedDataSource({ fileName: 'datasources.yml' });
  const configPage = await createDataSourceConfigPage({ type: ds.type });

  await page.route('http://linkedfactory.pod.com/kvin/values', async (route) =>
    await route.fulfill({ status: 200, body: 'OK' }));
  await page.route('http://linkedfactory.pod.com/sparql?**', async (route) =>
    await route.fulfill({ status: 200, contentType: 'application/sparql-results+json', body: '{"head":{},"boolean":true}' }));
  await configPage.ctx.page.getByPlaceholder('URL of LinkedFactory').fill('http://linkedfactory.pod.com');
  await expect(configPage.saveAndTest({ path: 'http://linkedfactory.pod.com' })).toBeOK();

});

test('"Save & test" should display error alert box when KVIN endpoint fails', async ({
  createDataSourceConfigPage,
  readProvisionedDataSource,
  page
}) => {
  const ds = await readProvisionedDataSource({ fileName: 'datasources.yml' });
  const configPage = await createDataSourceConfigPage({ type: ds.type });
  await page.route('http://linkedfactory.pod.com/kvin/values', async (route) =>
    await route.fulfill({ status: 400, body: 'error' }));
  await page.route('http://linkedfactory.pod.com/sparql?**', async (route) =>
    await route.fulfill({ status: 200, contentType: 'application/sparql-results+json', body: '{"head":{},"boolean":true}' }));
  await configPage.ctx.page.getByPlaceholder('URL of LinkedFactory').fill('http://linkedfactory.pod.com');
  configPage.saveAndTest({ path: 'http://linkedfactory.pod.com' })
  await expect(configPage).toHaveAlert('error');
});

test('"Save & test" should use the separately configured KVIN endpoint', async ({
  createDataSourceConfigPage,
  readProvisionedDataSource,
  page,
}) => {
  const ds = await readProvisionedDataSource({ fileName: 'datasources.yml' });
  const configPage = await createDataSourceConfigPage({ type: ds.type });

  await page.route('http://kvin.pod.com/api/values', async (route) =>
    await route.fulfill({ status: 200, body: 'OK' }));
  await page.route('http://linkedfactory.pod.com/sparql?**', async (route) =>
    await route.fulfill({ status: 200, contentType: 'application/sparql-results+json', body: '{"head":{},"boolean":true}' }));
  await configPage.ctx.page.getByPlaceholder('URL of LinkedFactory').fill('http://linkedfactory.pod.com');
  await configPage.ctx.page.locator('label[for="config-editor-separate-endpoints"]').click();
  await configPage.ctx.page.locator('#config-editor-kvin-url').fill('http://kvin.pod.com/api');
  await expect(configPage.saveAndTest({ path: 'http://kvin.pod.com/api' })).toBeOK();
});

test('"Save & test" should display error alert box when SPARQL endpoint fails', async ({
  createDataSourceConfigPage,
  readProvisionedDataSource,
  page
}) => {
  const ds = await readProvisionedDataSource({ fileName: 'datasources.yml' });
  const configPage = await createDataSourceConfigPage({ type: ds.type });
  await page.route('http://linkedfactory.pod.com/kvin/values', async (route) =>
    await route.fulfill({ status: 200, body: 'OK' }));
  await page.route('http://linkedfactory.pod.com/sparql?**', async (route) =>
    await route.fulfill({ status: 500, body: 'error' }));
  await configPage.ctx.page.getByPlaceholder('URL of LinkedFactory').fill('http://linkedfactory.pod.com');
  configPage.saveAndTest({ path: 'http://linkedfactory.pod.com' })
  await expect(configPage).toHaveAlert('error');
});

test('"Save & test" should only check KVIN when SPARQL is disabled', async ({
  createDataSourceConfigPage,
  readProvisionedDataSource,
  page
}) => {
  const ds = await readProvisionedDataSource({ fileName: 'datasources.yml' });
  const configPage = await createDataSourceConfigPage({ type: ds.type });
  await page.route('http://linkedfactory.pod.com/kvin/values', async (route) =>
    await route.fulfill({ status: 200, body: 'OK' }));
  // a SPARQL request would fail
  await page.route('http://linkedfactory.pod.com/sparql?**', async (route) =>
    await route.fulfill({ status: 500, body: 'error' }));
  await configPage.ctx.page.getByPlaceholder('URL of LinkedFactory').fill('http://linkedfactory.pod.com');
  await configPage.ctx.page.locator('label[for="config-editor-sparql-enabled"]').click();
  await expect(configPage.saveAndTest({ path: 'http://linkedfactory.pod.com' })).toBeOK();
  await expect(configPage).toHaveAlert('success');
});
