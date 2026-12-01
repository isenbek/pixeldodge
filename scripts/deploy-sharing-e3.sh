#!/usr/bin/env bash
# Runs the kit's script (bin/app-deploy-e3.sh): the site, NGINX, what each visitor gets, the live check.
cd "$(dirname "$0")/.." && exec node_modules/@tinymachines/kit/bin/app-deploy-e3.sh "$@"
