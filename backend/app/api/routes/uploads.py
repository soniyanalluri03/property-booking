import io
import uuid

import cloudinary
import cloudinary.uploader

from fastapi import (
    APIRouter,
    UploadFile,
    File,
    HTTPException,
    Depends,
)

from starlette.concurrency import run_in_threadpool

from app.core.config import settings
from app.api.deps import current_user


router = APIRouter(
    prefix="/uploads",
    tags=["Uploads"],
)


ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
}

MAX_IMAGE_SIZE = 8 * 1024 * 1024


cloudinary.config(
    cloud_name=settings.CLOUDINARY_CLOUD_NAME,
    api_key=settings.CLOUDINARY_API_KEY,
    api_secret=settings.CLOUDINARY_API_SECRET,
    secure=True,
)


@router.post("/image")
async def upload_image(
    file: UploadFile = File(...),
    _=Depends(current_user),
):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, WEBP and AVIF images are allowed",
        )

    data = await file.read(MAX_IMAGE_SIZE + 1)

    if len(data) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image exceeds 8 MB",
        )

    if not data:
        raise HTTPException(
            status_code=400,
            detail="Image file is empty",
        )

    public_id = str(uuid.uuid4())

    try:
        result = await run_in_threadpool(
            cloudinary.uploader.upload,
            io.BytesIO(data),
            folder="stayluxe/images",
            public_id=public_id,
            resource_type="image",
            overwrite=False,
        )

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Unable to upload image to Cloudinary",
        )

    return {
        "filename": file.filename,
        "public_id": result.get("public_id"),
        "url": result.get("secure_url"),
        "width": result.get("width"),
        "height": result.get("height"),
        "format": result.get("format"),
    }