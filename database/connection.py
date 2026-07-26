import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# SQLite local fallback database path
DB_PATH = os.path.join(os.path.dirname(__file__), "..", "crimepilot.db")
DATABASE_URL = f"sqlite:///{DB_PATH}"

# Setup SQLAlchemy engine
engine = create_engine(
    DATABASE_URL, 
    connect_args={"check_same_thread": False} # SQLite thread allowance
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    """FastAPI helper dependency that yields a DB session and always closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Catalyst Data Store Integration abstract
def get_catalyst_datastore(request_context=None):
    """
    Returns the Zoho Catalyst Datastore instance if running under serverless environment.
    Usage:
        app = zcatalyst_sdk.initialize(request_context)
        datastore = app.datastore()
    """
    try:
        import zcatalyst_sdk
        app = zcatalyst_sdk.initialize(request_context)
        return app.datastore()
    except ImportError:
        # Fallback for local testing without Catalyst SDK installed
        return None
