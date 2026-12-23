import { describe, expect, it, vi } from 'vitest';

import plugin from '../src';
import register from '../src/register';
import config from '../src/config';
import { PLUGIN_ID } from '../../admin/src/pluginId';
import pkg from '../../package.json';

const createStrapi = () => {
  const registerCustomField = vi.fn();
  const strapi = { customFields: { register: registerCustomField } };
  return { strapi: strapi as any, registerCustomField };
};

describe('server register', () => {
  it('registers the country-select custom field as a string field', () => {
    const { strapi, registerCustomField } = createStrapi();

    register({ strapi });

    expect(registerCustomField).toHaveBeenCalledTimes(1);
    expect(registerCustomField).toHaveBeenCalledWith({
      name: 'country-select',
      plugin: 'strapi-country-select',
      type: 'string',
    });
  });

  it('uses the plugin name from package.json', () => {
    expect(PLUGIN_ID).toBe(pkg.strapi.name);
    expect(PLUGIN_ID).toBe(pkg.name);
  });
});

describe('server plugin entry', () => {
  it('exposes the lifecycle hooks and plugin parts Strapi expects', () => {
    expect(plugin.register).toBe(register);
    expect(typeof plugin.bootstrap).toBe('function');
    expect(typeof plugin.destroy).toBe('function');
    expect(plugin.routes).toEqual([]);
    expect(plugin.controllers).toEqual({});
    expect(plugin.services).toEqual({});
    expect(plugin.contentTypes).toEqual({});
    expect(plugin.policies).toEqual({});
    expect(plugin.middlewares).toEqual({});
  });

  it('runs bootstrap and destroy without touching Strapi', () => {
    const { strapi, registerCustomField } = createStrapi();

    expect(() => plugin.bootstrap({ strapi })).not.toThrow();
    expect(() => plugin.destroy({ strapi })).not.toThrow();
    expect(registerCustomField).not.toHaveBeenCalled();
  });

  it('has an empty default config with a validator that accepts it', () => {
    expect(config.default).toEqual({});
    expect(() => config.validator()).not.toThrow();
  });
});
