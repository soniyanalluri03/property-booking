from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.router import api_router
    
@asynccontextmanager
async def lifespan(app: FastAPI):
    yield

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    debug=settings.DEBUG,
    lifespan=lifespan,
)
app.add_middleware(CORSMiddleware,allow_origins=settings.cors_origins,allow_credentials=True,allow_methods=["*"],allow_headers=["*"])
app.include_router(api_router,prefix=settings.API_V1_PREFIX)

@app.get(
    "/",
    include_in_schema=False,
)
async def root():
    return {
        "message": "stayluxe API is running",
        "docs": "/docs",
        "version": "1.0.0",
    }


@app.get(
    "/health",
    include_in_schema=False,
)
async def health():
    return {
        "status": "ok",
    }
