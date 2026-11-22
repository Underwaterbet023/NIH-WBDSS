import os
import sys
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Determine base storage dir for database
if "DATABASE_URL" in os.environ:
    DATABASE_URL = os.environ["DATABASE_URL"]
else:
    # If frozen with PyInstaller or running in desktop package
    if getattr(sys, 'frozen', False):
        base_dir = os.path.dirname(sys.executable)
    else:
        base_dir = os.path.dirname(os.path.abspath(__file__))
    
    db_path = os.path.join(base_dir, "higdss.db")
    if not os.path.exists(db_path):
        # Fallback to parent workspace dir or cwd
        parent_db = os.path.abspath(os.path.join(base_dir, "..", "higdss.db"))
        if os.path.exists(parent_db):
            db_path = parent_db
        elif os.path.exists(os.path.join(os.getcwd(), "higdss.db")):
            db_path = os.path.join(os.getcwd(), "higdss.db")
            
    DATABASE_URL = f"sqlite:///{os.path.abspath(db_path)}"

# Disable same_thread check for SQLite to allow WebSocket threads to write
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

