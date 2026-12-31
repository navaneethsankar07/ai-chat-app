from fastapi import APIRouter

from app.api.v1.conversations import router as conversations_router
from app.api.v1.chat import router as chat_router

router = APIRouter()


@router.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy"}


router.include_router(conversations_router)
router.include_router(chat_router)
