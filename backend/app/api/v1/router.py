from fastapi import APIRouter

from app.api.v1.conversations import router as conversations_router

router = APIRouter()


@router.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy"}


router.include_router(conversations_router)
