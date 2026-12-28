module.exports = {
  apps: [
    {
      name: 'shara-art',
      script: './server.js',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '150M',
      env: {
        NODE_ENV: 'production',
        HOST: '127.0.0.1',
        PORT: '3050',
        TRUST_PROXY: '1',
      },
    },
  ],
};
