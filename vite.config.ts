import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';import {cpSync} from 'node:fs';
export default defineConfig({plugins:[react(),{name:'copy-engineering-docs',closeBundle(){cpSync('docs','dist/docs',{recursive:true});}}],base:process.env.GITHUB_ACTIONS?'/conveyor-drive-calculator/':'/'});
