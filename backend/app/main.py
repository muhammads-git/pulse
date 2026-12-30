from fastapi import FastAPI

from app.modules.auth.routes import router as auth_router
from app.modules.endpoints.routes import router as endpoints_router
from app.modules.monitoring import models as monitoring_models


app = FastAPI(title="Pulse")
app.include_router(auth_router)
app.include_router(endpoints_router)