# backend/routers/documents.py
from fastapi import APIRouter, UploadFile, File, Form, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Document
from services.ocr_service import process_document
from services.vector_store import add_document_to_store
import aiofiles, os, uuid

router = APIRouter()

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    doc_type: str = Form("form16"),
    user_id: int = Form(1),
    db: Session = Depends(get_db)
):
    # Save file to disk
    ext = os.path.splitext(file.filename)[1]
    fname = f"{uuid.uuid4()}{ext}"
    fpath = f"uploads/{fname}"
    
    async with aiofiles.open(fpath, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    # Run OCR
    ocr_result = process_document(fpath, doc_type)
    
    # Store in DB
    doc = Document(
        user_id=user_id,
        filename=file.filename,
        doc_type=doc_type,
        ocr_text=ocr_result["raw_text"],
        extracted_data=ocr_result["extracted_data"]
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    
    # Add to vector store for AI context
    add_document_to_store(
        ocr_result["raw_text"],
        {"user_id": user_id, "doc_type": doc_type, "doc_id": doc.id}
    )
    
    return {
        "status": "success",
        "doc_id": doc.id,
        "extracted_data": ocr_result["extracted_data"]
    }