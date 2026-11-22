# -*- mode: python ; coding: utf-8 -*-


a = Analysis(
    ['C:/1 D drive/youtube/NIH-GDSS/backend/main.py'],
    pathex=[],
    binaries=[],
    datas=[('C:/1 D drive/youtube/NIH-GDSS/backend/model_registry', 'model_registry'), ('C:/1 D drive/youtube/NIH-GDSS/backend/higdss.db', '.'), ('C:/1 D drive/youtube/NIH-GDSS/backend/grace_national_cache.json', '.'), ('C:/1 D drive/youtube/NIH-GDSS/backend/.google_earth_engine_key.json', '.'), ('C:/1 D drive/youtube/NIH-GDSS/logo.png', '.')],
    hiddenimports=['uvicorn', 'uvicorn.logging', 'uvicorn.loops', 'uvicorn.loops.auto', 'uvicorn.protocols', 'uvicorn.protocols.http', 'uvicorn.protocols.http.auto', 'uvicorn.protocols.http.h11_impl', 'uvicorn.protocols.http.httptools_impl', 'uvicorn.protocols.websockets', 'uvicorn.protocols.websockets.auto', 'uvicorn.protocols.websockets.websockets_impl', 'uvicorn.protocols.websockets.wsproto_impl', 'uvicorn.lifespan', 'uvicorn.lifespan.on', 'uvicorn.lifespan.off', 'fastapi', 'pydantic', 'sqlalchemy', 'sqlalchemy.sql.default_comparator', 'sklearn', 'sklearn.utils._typedefs', 'sklearn.neighbors._typedefs', 'sklearn.tree._utils', 'xgboost', 'scipy', 'scipy.special.cython_special', 'scipy.spatial.transform._rotation', 'reportlab', 'reportlab.lib', 'reportlab.pdfgen', 'reportlab.platypus', 'docx', 'shapefile', 'PIL', 'PIL.Image', 'bcrypt', 'jwt', 'openpyxl', 'matplotlib'],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='higdss_backend',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=['C:/1 D drive/youtube/NIH-GDSS/logo.ico'],
)
coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=True,
    upx_exclude=[],
    name='higdss_backend',
)
