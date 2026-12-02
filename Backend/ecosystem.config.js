module.exports = {
  apps: [
    {
      name: "untawad-backend",
      script: "src/index.js",
      node_args: "-r dotenv/config",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "400M",
      restart_delay: 5000,
      env_production: {
        NODE_ENV: "production",
        PORT: 8000,
        HOST: "127.0.0.1",
      },
    },
  ],
};
