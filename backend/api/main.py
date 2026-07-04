from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routes import router
from config.settings import API_TITLE, API_VERSION, FRONTEND_URL

app = FastAPI(
    title=API_TITLE,
    version=API_VERSION
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.get("/")
def root():
    return {
        "message": "Healthcare Commercial Analytics Engine Running"
    }