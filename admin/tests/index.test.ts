import { describe, expect, it, vi } from 'vitest';

import adminPlugin from '../src';
import en from '../src/translations/en.json';
import { PLUGIN_ID } from '../src/pluginId';

const createApp = () => ({
  customFields: { register: vi.fn() },
  registerPlugin: vi.fn(),
});

describe('admin register', () => {
  it('registers the country-select custom field', () => {
    const app = createApp();

    adminPlugin.register(app);

    expect(app.customFields.register).toHaveBeenCalledTimes(1);
    const field = app.customFields.register.mock.calls[0][0];

    expect(field).toMatchObject({
      name: 'country-select',
      pluginId: PLUGIN_ID,
      type: 'string',
      intlLabel: { id: `${PLUGIN_ID}.form.label` },
      intlDescription: { id: `${PLUGIN_ID}.form.description` },
    });
    expect(typeof field.icon).toBe('function');
  });

  it('uses label and description ids that exist in the English translations', () => {
    const app = createApp();
    adminPlugin.register(app);
    const field = app.customFields.register.mock.calls[0][0];

    for (const id of [field.intlLabel.id, field.intlDescription.id]) {
      expect(Object.keys(en).map((key) => `${PLUGIN_ID}.${key}`)).toContain(id);
    }
  });

  it('offers the required and private options with default labels', () => {
    const app = createApp();
    adminPlugin.register(app);
    const field = app.customFields.register.mock.calls[0][0];

    const [section] = field.options.advanced;
    expect(section.sectionTitle).toEqual({ id: 'global.settings', defaultMessage: 'Settings' });

    const items = section.items.map((item: any) => ({
      name: item.name,
      type: item.type,
      label: item.intlLabel.defaultMessage,
    }));
    expect(items).toEqual([
      { name: 'required', type: 'checkbox', label: 'Required field' },
      { name: 'private', type: 'checkbox', label: 'Private field' },
    ]);
    for (const item of section.items) {
      expect(item.description.defaultMessage).toEqual(expect.any(String));
    }
  });

  it('loads the input component lazily', () => {
    const app = createApp();
    adminPlugin.register(app);
    const field = app.customFields.register.mock.calls[0][0];

    expect(typeof field.components.Input).toBe('function');
  });

  it('registers the plugin with its initializer', () => {
    const app = createApp();

    adminPlugin.register(app);

    expect(app.registerPlugin).toHaveBeenCalledWith(
      expect.objectContaining({ id: PLUGIN_ID, name: PLUGIN_ID, isReady: false })
    );
    expect(typeof app.registerPlugin.mock.calls[0][0].initializer).toBe('function');
  });
});

describe('admin registerTrads', () => {
  it('returns prefixed English translations', async () => {
    const result = await adminPlugin.registerTrads({ locales: ['en'] });

    expect(result).toEqual([
      {
        locale: 'en',
        data: {
          'strapi-country-select.form.label': 'Country Select',
          'strapi-country-select.form.description': 'Select a country',
        },
      },
    ]);
  });

  it('returns empty translations for a locale without a file', async () => {
    const result = await adminPlugin.registerTrads({ locales: ['en', 'xx'] });

    expect(result).toHaveLength(2);
    expect(result[1]).toEqual({ locale: 'xx', data: {} });
  });
});
