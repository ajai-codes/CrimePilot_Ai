from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api import crimes, analytics, chat, predict, report, auth, patrol, notification

app = FastAPI(title="CrimePilot AI", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow any frontend host during hackathon demo
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(crimes.router)
app.include_router(analytics.router)
app.include_router(chat.router)
app.include_router(predict.router)
app.include_router(report.router)
app.include_router(auth.router)
app.include_router(patrol.router)
app.include_router(notification.router)


@app.get("/")
def health():
    return {"status": "ok", "service": "CrimePilot AI backend"}
