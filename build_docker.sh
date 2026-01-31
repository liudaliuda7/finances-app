#!/bin/bash
NAMESPACE="${1:-codebase_b1004_app}"
docker build -t "$NAMESPACE" .