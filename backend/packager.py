'''
HIGDSS Backend Freezer & Packager using PyInstaller
Bundles FastAPI, Uvicorn, ML Models, SQLite Database, and Hydrological Engine
into a standalone high-performance distribution.
'''

import os
import sys
import shutil
import subprocess

def package_backend():
    workspace_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
    backend_dir = os.path.join(workspace_root, 'backend')
    desktop_dir = os.path.join(workspace_root, 'desktop')
    output_dist_dir = os.path.join(desktop_dir, 'backend_dist')
    
    print('=' * 60)
    print('HIGDSS BACKEND PYINSTALLER COMPILATION')
    print(f'Workspace: {workspace_root}')
    print(f'Backend:   {backend_dir}')
    print(f'Target:    {output_dist_dir}')
    print('=' * 60)

    if os.path.exists(output_dist_dir):
        print(f'Cleaning previous build at: {output_dist_dir}')
        shutil.rmtree(output_dist_dir, ignore_errors=True)

    main_script = os.path.join(backend_dir, 'main.py')
    
    data_args = []
    
    model_registry_path = os.path.join(backend_dir, 'model_registry')
    if os.path.exists(model_registry_path):
        data_args.extend(['--add-data', f'{model_registry_path};model_registry'])
        
    db_path = os.path.join(backend_dir, 'higdss.db')
    if os.path.exists(db_path):
        data_args.extend(['--add-data', f'{db_path};.'])
        
    grace_cache = os.path.join(backend_dir, 'grace_national_cache.json')
    if os.path.exists(grace_cache):
        data_args.extend(['--add-data', f'{grace_cache};.'])
        
    gee_key = os.path.join(backend_dir, '.google_earth_engine_key.json')
    if os.path.exists(gee_key):
        data_args.extend(['--add-data', f'{gee_key};.'])

    logo_file = os.path.join(workspace_root, 'logo.png')
    if os.path.exists(logo_file):
        data_args.extend(['--add-data', f'{logo_file};.'])

    hidden_imports = [
        'uvicorn',
        'uvicorn.logging',
        'uvicorn.loops',
        'uvicorn.loops.auto',
        'uvicorn.protocols',
        'uvicorn.protocols.http',
        'uvicorn.protocols.http.auto',
        'uvicorn.protocols.http.h11_impl',
        'uvicorn.protocols.http.httptools_impl',
        'uvicorn.protocols.websockets',
        'uvicorn.protocols.websockets.auto',
        'uvicorn.protocols.websockets.websockets_impl',
        'uvicorn.protocols.websockets.wsproto_impl',
        'uvicorn.lifespan',
        'uvicorn.lifespan.on',
        'uvicorn.lifespan.off',
        'fastapi',
        'pydantic',
        'sqlalchemy',
        'sqlalchemy.sql.default_comparator',
        'sklearn',
        'sklearn.utils._typedefs',
        'sklearn.neighbors._typedefs',
        'sklearn.tree._utils',
        'xgboost',
        'scipy',
        'scipy.special.cython_special',
        'scipy.spatial.transform._rotation',
        'reportlab',
        'reportlab.lib',
        'reportlab.pdfgen',
        'reportlab.platypus',
        'docx',
        'shapefile',
        'PIL',
        'PIL.Image',
        'bcrypt',
        'jwt',
        'openpyxl',
        'matplotlib'
    ]
    
    hidden_args = []
    for h in hidden_imports:
        hidden_args.extend(['--hidden-import', h])

    cmd = [
        sys.executable,
        '-m',
        'PyInstaller',
        '--noconfirm',
        '--onedir',
        '--windowed',
        '--name', 'higdss_backend',
        '--distpath', desktop_dir,
        '--workpath', os.path.join(backend_dir, 'build'),
        '--specpath', backend_dir,
        *data_args,
        *hidden_args,
        main_script
    ]
    
    icon_file = os.path.join(workspace_root, 'logo.ico')
    if os.path.exists(icon_file):
        cmd.extend(['--icon', icon_file])

    print('Running PyInstaller command...')
    result = subprocess.run(cmd, cwd=backend_dir)
    if result.returncode != 0:
        print('PyInstaller build failed!')
        sys.exit(result.returncode)
        
    print('PyInstaller compilation completed successfully!')
    
    default_out = os.path.join(desktop_dir, 'higdss_backend')
    if os.path.exists(default_out) and default_out != output_dist_dir:
        if os.path.exists(output_dist_dir):
            shutil.rmtree(output_dist_dir)
        os.rename(default_out, output_dist_dir)

    dest_db = os.path.join(output_dist_dir, 'higdss.db')
    if not os.path.exists(dest_db) and os.path.exists(db_path):
        shutil.copy2(db_path, dest_db)
        print('Copied initial higdss.db to backend_dist.')

    dest_logo = os.path.join(output_dist_dir, 'logo.png')
    if not os.path.exists(dest_logo) and os.path.exists(logo_file):
        shutil.copy2(logo_file, dest_logo)
        print('Copied logo.png to backend_dist.')

    print('Backend packaged ready at:', output_dist_dir)

if __name__ == '__main__':
    package_backend()
