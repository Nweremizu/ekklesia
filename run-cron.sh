#!/bin/bash
# Make sure this file is executable: chmod +x run-cron.sh

while [ true ]; do
    echo "Running the scheduler..."
    php artisan schedule:run --verbose --no-interaction &
    sleep 60
done
