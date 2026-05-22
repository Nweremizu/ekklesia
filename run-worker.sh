#!/bin/bash
# Make sure this file is executable: chmod +x run-worker.sh

php artisan queue:work
