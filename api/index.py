"""Vercel entry point for the RLIQ FastAPI backend.

Vercel runs Python files in /api as serverless functions. vercel.json sends
every /api/* request here; the FastAPI app in backend/server.py already serves
its routes under /api, so the paths line up without changes.
"""
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
sys.path.insert(0, str(BACKEND_DIR))

from server import app  # noqa: E402,F401  (Vercel looks for `app`)
