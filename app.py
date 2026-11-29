"""PrepFlow AI — Personalized Study Plan Generator (Streamlit Host).

Serves the full-featured, responsive PrepFlow AI web application
directly inside Streamlit (both locally and on Streamlit Community Cloud).
"""

from __future__ import annotations

import os
import re
import streamlit as st
import streamlit.components.v1 as components

st.set_page_config(
    page_title="PrepFlow AI | Personalized Study Plan Generator",
    page_icon="📚",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Remove all default Streamlit padding, header, footer, and make iframe 100% full-bleed
st.markdown(
    """
    <style>
        #MainMenu, header, footer, [data-testid="stToolbar"], [data-testid="stDecoration"], [data-testid="stStatusWidget"] {
            display: none !important;
        }
        .stApp, [data-testid="stAppViewContainer"], .main, .block-container {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            overflow: hidden !important;
        }
        [data-testid="stIFrame"], iframe {
            width: 100vw !important;
            height: 100dvh !important;
            min-height: 100dvh !important;
            border: none !important;
            display: block !important;
            overflow-y: auto !important;
            -webkit-overflow-scrolling: touch !important;
        }
    </style>
    """,
    unsafe_allow_html=True,
)


@st.cache_data(show_spinner=False)
def load_inlined_frontend_html() -> str:
    """Reads frontend/dist/index.html and inlines built CSS and JS assets."""
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dist_dir = os.path.join(base_dir, "frontend", "dist")
    index_path = os.path.join(dist_dir, "index.html")

    if not os.path.exists(index_path):
        return (
            "<div style='font-family:sans-serif;padding:40px;text-align:center;'>"
            "<h2>PrepFlow AI Frontend Build Missing</h2>"
            "<p>Run <code>cd frontend && npm run build</code> to generate <code>frontend/dist</code>.</p>"
            "</div>"
        )

    with open(index_path, "r", encoding="utf-8") as f:
        html = f.read()

    # Inline stylesheet <link rel="stylesheet" ... href="/assets/...">
    def replace_css(match: re.Match) -> str:
        href = match.group(1).lstrip("/")
        css_path = os.path.join(dist_dir, href)
        if os.path.exists(css_path):
            with open(css_path, "r", encoding="utf-8") as cf:
                return f"<style>\n{cf.read()}\n</style>"
        return match.group(0)

    html = re.sub(
        r'<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>',
        replace_css,
        html,
    )

    # Inline module script <script type="module" ... src="/assets/..."></script>
    def replace_js(match: re.Match) -> str:
        src = match.group(1).lstrip("/")
        js_path = os.path.join(dist_dir, src)
        if os.path.exists(js_path):
            with open(js_path, "r", encoding="utf-8") as jf:
                # Escape </script> if present inside bundle string literals
                js_code = jf.read().replace("</script>", "<\\/script>")
                return f'<script type="module">\n{js_code}\n</script>'
        return match.group(0)

    html = re.sub(
        r'<script\s+type="module"[^>]*src="([^"]+)"[^>]*></script>',
        replace_js,
        html,
    )

    return html


app_html = load_inlined_frontend_html()
components.html(app_html, height=900, scrolling=True)
