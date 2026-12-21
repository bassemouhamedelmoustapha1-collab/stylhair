import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes';

export default defineConfig({
  name: 'styl-hair',
  title: 'STYL HAIR',
  projectId: '9olyfite',
  dataset: 'production',
  plugins: [structureTool()],
  schema: { types: schemaTypes },
});
