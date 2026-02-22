import json
import os
import uuid
from datetime import datetime, timezone
from typing import Optional, List

import aiofiles
from fastapi import APIRouter, Form, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse

from es_client import es, MEDICINES_INDEX
from models import MedicineUpdate

router = APIRouter()

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "uploads", "medicines")
os.makedirs(UPLOAD_DIR, exist_ok=True)


async def save_images(files: List[UploadFile], record_id: str) -> List[str]:
    saved = []
    folder = os.path.join(UPLOAD_DIR, record_id)
    os.makedirs(folder, exist_ok=True)
    for file in files:
        if not file.filename:
            continue
        ext = os.path.splitext(file.filename)[1].lower()
        fname = f"{uuid.uuid4()}{ext}"
        path = os.path.join(folder, fname)
        async with aiofiles.open(path, "wb") as f:
            content = await file.read()
            await f.write(content)
        saved.append(f"/uploads/medicines/{record_id}/{fname}")
    return saved


@router.get("/medicines")
async def list_medicines(memberId: Optional[str] = None):
    query = {"match_all": {}}
    if memberId:
        query = {"term": {"memberId": memberId}}
    result = await es.search(
        index=MEDICINES_INDEX,
        body={"query": query, "size": 200, "sort": [{"createdAt": "desc"}]},
    )
    return [{"id": hit["_id"], **hit["_source"]} for hit in result["hits"]["hits"]]


@router.post("/medicines")
async def create_medicine(
    data: str = Form(...),
    images: List[UploadFile] = File(default=[]),
):
    payload = json.loads(data)
    record_id = str(uuid.uuid4())
    image_urls = await save_images(images, record_id)
    doc = {
        **payload,
        "imageUrls": image_urls,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    await es.index(index=MEDICINES_INDEX, id=record_id, body=doc)
    await es.indices.refresh(index=MEDICINES_INDEX)
    return {"id": record_id, **doc}


@router.get("/medicines/{medicine_id}")
async def get_medicine(medicine_id: str):
    try:
        result = await es.get(index=MEDICINES_INDEX, id=medicine_id)
        return {"id": result["_id"], **result["_source"]}
    except Exception:
        raise HTTPException(status_code=404, detail="Medicine not found")


@router.put("/medicines/{medicine_id}")
async def update_medicine(medicine_id: str, update: MedicineUpdate):
    try:
        await es.update(
            index=MEDICINES_INDEX,
            id=medicine_id,
            body={"doc": {k: v for k, v in update.dict().items() if v is not None}},
        )
        await es.indices.refresh(index=MEDICINES_INDEX)
        result = await es.get(index=MEDICINES_INDEX, id=medicine_id)
        return {"id": result["_id"], **result["_source"]}
    except Exception:
        raise HTTPException(status_code=404, detail="Medicine not found")


@router.delete("/medicines/{medicine_id}")
async def delete_medicine(medicine_id: str):
    try:
        await es.delete(index=MEDICINES_INDEX, id=medicine_id)
        await es.indices.refresh(index=MEDICINES_INDEX)
        return {"status": "deleted"}
    except Exception:
        raise HTTPException(status_code=404, detail="Medicine not found")


@router.post("/medicines/{medicine_id}/images")
async def upload_medicine_images(
    medicine_id: str,
    images: List[UploadFile] = File(...),
):
    try:
        result = await es.get(index=MEDICINES_INDEX, id=medicine_id)
    except Exception:
        raise HTTPException(status_code=404, detail="Medicine not found")

    new_urls = await save_images(images, medicine_id)
    existing_urls = result["_source"].get("imageUrls", [])
    all_urls = existing_urls + new_urls

    await es.update(
        index=MEDICINES_INDEX,
        id=medicine_id,
        body={"doc": {"imageUrls": all_urls}},
    )
    await es.indices.refresh(index=MEDICINES_INDEX)
    return {"imageUrls": all_urls}
