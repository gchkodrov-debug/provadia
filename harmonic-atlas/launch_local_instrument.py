#!/usr/bin/env python3
import http.server, socketserver, webbrowser, mimetypes, os

os.chdir(os.path.dirname(os.path.abspath(__file__)))
mimetypes.add_type('application/javascript', '.mjs')
mimetypes.add_type('model/gltf-binary', '.glb')

PORT = 8765
Handler = http.server.SimpleHTTPRequestHandler
with socketserver.TCPServer(('127.0.0.1', PORT), Handler) as httpd:
    url = f'http://127.0.0.1:{PORT}/index.html'
    print(f'PROVADIA HA-E01 v12.0.0-rc1 Offline Standalone running at {url}')
    try:
        webbrowser.open(url)
    except Exception:
        pass
    httpd.serve_forever()
