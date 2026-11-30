import { createBackendModule } from '@backstage/backend-plugin-api';
import {
  createTemplateAction,
  scaffolderActionsExtensionPoint,
} from '@backstage/plugin-scaffolder-node';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

/**
 * Adds a newly generated Backstage Group YAML file to the reviewed catalog
 * Location index. The index is fetched from the platform repository by the
 * scaffolder immediately before this action, so previously onboarded teams
 * are preserved when another team is created.
 */
export function createCatalogGroupIndexAction() {
  return createTemplateAction({
    id: 'idp:catalog:add-group-index-entry',
    description: 'Register a generated Backstage Group in the reviewed catalog index',
    schema: {
      input: {
        teamName: (z) =>
          z.string().regex(/^[a-z][a-z0-9-]{1,28}[a-z0-9]$/),
      },
    },
    async handler(ctx) {
      const { teamName } = ctx.input;
      const indexPath = resolve(
        ctx.workspacePath,
        'backstage',
        'catalog',
        'all-entities.yaml',
      );
      const contents = await readFile(indexPath, 'utf8');
      const target = `    - ./groups/${teamName}.yaml`;

      if (contents.split(/\r?\n/).includes(target.trimStart())) {
        ctx.logger.info(`Group ${teamName} is already registered in all-entities.yaml.`);
        return;
      }

      const anchor = '  targets:\n';
      const insertionPoint = contents.indexOf(anchor);
      if (insertionPoint < 0) {
        throw new Error('Could not find spec.targets in backstage/catalog/all-entities.yaml');
      }

      const offset = insertionPoint + anchor.length;
      const updated =
        contents.slice(0, offset) + target + '\n' + contents.slice(offset);
      await writeFile(indexPath, updated, 'utf8');
      ctx.logger.info(`Registered Group ${teamName} in backstage/catalog/all-entities.yaml.`);
    },
  });
}

export const idpCatalogGroupIndexModule = createBackendModule({
  pluginId: 'scaffolder',
  moduleId: 'idp-catalog-group-index',
  register(env) {
    env.registerInit({
      deps: {
        scaffolder: scaffolderActionsExtensionPoint,
      },
      async init({ scaffolder }) {
        scaffolder.addActions(createCatalogGroupIndexAction());
      },
    });
  },
});
