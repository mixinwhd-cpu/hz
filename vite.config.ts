import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // 加载环境变量，允许在本地 .env 文件或云端构建环境中设置 API_KEY
  // @ts-ignore
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    plugins: [react()],
    // 静态部署关键配置：将 process.env.API_KEY 替换为具体的值
    define: {
      'process.env.API_KEY': JSON.stringify(env.API_KEY || process.env.API_KEY)
    },
    // 确保资源路径为相对路径，适配对象存储（COS）或非根目录部署
    base: './',
  };
});