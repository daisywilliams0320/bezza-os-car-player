import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({base:'./',build:{assetsInlineLimit:15000000,rolldownOptions:{output:{codeSplitting:false}}},plugins:[react()]});
