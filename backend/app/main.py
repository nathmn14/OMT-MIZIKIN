from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException
from app.core.config import settings
from app.api.router import api_router


class SPAStaticFiles(StaticFiles):
    async def get_response(self, path: str, scope):
        try:
            return await super().get_response(path, scope)
        except (FileNotFoundError, StarletteHTTPException) as exc:
            status_code = getattr(exc, "status_code", None)
            if status_code is not None and status_code != 404:
                raise
            return await super().get_response("spa.html", scope)


app = FastAPI(title=settings.app_name)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


# ensure database tables exist and seed initial data on startup
@app.on_event("startup")
async def startup_event():
    from app.db import init_db
    # create tables if missing and add default users/events
    await init_db.init_models()
    await init_db.seed_data()

frontend_dir = Path(__file__).resolve().parents[2] / "frontend"


@app.get("/login", include_in_schema=False)
async def login_page():
    return FileResponse(frontend_dir / "login.html")


@app.get("/register", include_in_schema=False)
async def register_page():
    return FileResponse(frontend_dir / "register.html")


@app.get("/dashboard/admin/users", include_in_schema=False)
async def admin_users_page():
    return FileResponse(frontend_dir / "admin-users.html")


@app.get("/dashboard/admin", include_in_schema=False)
async def admin_dashboard_page():
    return FileResponse(frontend_dir / "admin.html")


@app.get("/dashboard/organizer/events/new", include_in_schema=False)
async def organizer_event_form_page():
    return FileResponse(frontend_dir / "organizer-new.html")


@app.get("/dashboard/events/{event_id}", include_in_schema=False)
async def organizer_event_page(event_id: int):
    return FileResponse(frontend_dir / "organizer-event.html")


@app.get("/dashboard/organizer", include_in_schema=False)
async def organizer_dashboard_page():
    return FileResponse(frontend_dir / "organizer.html")


@app.get("/dashboard/verifier", include_in_schema=False)
async def verifier_dashboard_page():
    return FileResponse(frontend_dir / "verifier.html")


@app.get("/events/{event_id}/checkout", include_in_schema=False)
async def checkout_page(event_id: int):
    return FileResponse(frontend_dir / "checkout.html")


@app.get("/events/{event_id}/success", include_in_schema=False)
async def ticket_success_page(event_id: int):
    return FileResponse(frontend_dir / "success.html")


@app.get("/events/{event_id}", include_in_schema=False)
async def event_page(event_id: int):
    return FileResponse(frontend_dir / "event.html")


@app.get("/health")
async def health():
    return {"status": "ok", "name": settings.app_name}

if frontend_dir.is_dir():
    app.mount("/", SPAStaticFiles(directory=frontend_dir, html=True), name="frontend")
else:
    @app.get("/")
    async def root():
        return JSONResponse({"status": "ok", "name": settings.app_name})
