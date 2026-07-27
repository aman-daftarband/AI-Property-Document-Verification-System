import multiprocessing

# Gunicorn configuration file
bind = "0.0.0.0:10000"  # Default Render port is usually 10000 or set by PORT env
workers = multiprocessing.cpu_count() * 2 + 1
threads = 2
timeout = 120
keepalive = 2

# Logging
accesslog = "-"
errorlog = "-"
loglevel = "info"
