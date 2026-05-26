module.exports = {
  apps: [
    {
      name: 'edir-api',
      script: './dist/app.js',
      instances: 'max', // Use all CPU cores
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
        PORT: 5000
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000
      },
      // Logging
      log_file: './logs/combined.log',
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      // Restart policies
      min_uptime: '10s',
      max_restarts: 5,
      // Memory management
      max_memory_restart: '512M',
      // Health monitoring
      kill_timeout: 5000,
      listen_timeout: 10000,
      // Auto-restart on failure
      autorestart: true,
      // Don't restart if crashing too fast
      exp_backoff_restart_delay: 100
    }
  ]
};
