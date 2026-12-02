module.exports = {
  apps: [
    {
      name: "task-manager",
      script: "npm",
      args: "start",

      instances: "max",
      exec_mode: "cluster",

      autorestart: true,
      watch: false,

      max_memory_restart: "300M",
      restart_delay: 5000,

      env: {
        NODE_ENV: "production"
      }
    }
  ]
};