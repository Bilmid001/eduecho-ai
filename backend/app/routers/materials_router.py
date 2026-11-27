import os
import uuid
import mimetypes
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, LearningMaterial, AIExplanation, AudioLesson
from ..schemas import MaterialOut, MaterialRename, EquationRequest
from ..auth import get_current_user
from ..ai_engine import (
    analyze_educational_image,
    explain_math_equation,
    explain_lecture_document,
    extract_text_from_document,
)

router = APIRouter(tags=["Materials & AI"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)
ALLOWED_IMAGE_EXTS = {"png", "jpg", "jpeg", "webp"}
ALLOWED_DOC_EXTS = {"pdf", "docx", "txt", "md"}
MAX_FILE_SIZE = 15 * 1024 * 1024  # 15 MB

@router.post("/api/materials/upload", response_model=MaterialOut)
async def upload_and_process_material(
    file: UploadFile = File(...),
    title: str = Form(""),
    category: str = Form("Diagram"),
    user_note: str = Form(""),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file selected.")

    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_IMAGE_EXTS and ext not in ALLOWED_DOC_EXTS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '.{ext}'. Allowed: PNG, JPG, JPEG, PDF, DOCX, TXT."
        )

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File exceeds the 15 MB maximum limit.")

    safe_name = f"{uuid.uuid4().hex}_{file.filename}"
    saved_path = os.path.join(UPLOAD_DIR, safe_name)
    with open(saved_path, "wb") as f:
        f.write(content)

    lesson_title = title.strip() or file.filename
    if ext in ALLOWED_IMAGE_EXTS:
        ai_result = await analyze_educational_image(
            filename=file.filename,
            file_bytes=content,
            mime_type=file.content_type or "image/png",
            user_note=user_note
        )
        detected_category = category if category else "Diagram"
    else:
        extracted = extract_text_from_document(saved_path, ext)
        ai_result = await explain_lecture_document(lesson_title, extracted)
        detected_category = "Lecture Note"

    material = LearningMaterial(
        user_id=current_user.id,
        title=lesson_title,
        file_type=ext.upper(),
        file_location=f"/uploads/{safe_name}",
        material_category=detected_category,
        processing_status="completed",
        is_saved=True
    )
    db.add(material)
    db.flush()

    explanation = AIExplanation(
        material_id=material.id,
        extracted_text=ai_result["extracted_text"],
        generated_explanation=ai_result["generated_explanation"],
        audio_script=ai_result["audio_script"],
        confidence_information=ai_result["confidence_information"],
        processing_time_ms=ai_result["processing_time_ms"]
    )
    db.add(explanation)
    db.flush()

    word_count = max(1, len(ai_result["audio_script"].split()))
    est_seconds = max(15, int(word_count / 2.3))
    mins, secs = divmod(est_seconds, 60)

    audio_lesson = AudioLesson(
        explanation_id=explanation.id,
        audio_location="tts-ready",
        duration=f"{mins:02d}:{secs:02d}"
    )
    db.add(audio_lesson)
    db.commit()
    db.refresh(material)
    return material

@router.post("/api/ai/analyse-image", response_model=MaterialOut)
async def ai_analyse_image(
    file: UploadFile = File(...),
    user_note: str = Form(""),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return await upload_and_process_material(
        file=file, title=file.filename or "Diagram Analysis", category="Diagram",
        user_note=user_note, current_user=current_user, db=db
    )

@router.post("/api/ai/explain-document", response_model=MaterialOut)
async def ai_explain_document(
    file: UploadFile = File(...),
    title: str = Form(""),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return await upload_and_process_material(
        file=file, title=title or file.filename or "Lecture Notes", category="Lecture Note",
        user_note="", current_user=current_user, db=db
    )

@router.post("/api/ai/explain-equation", response_model=MaterialOut)
async def ai_explain_equation(
    payload: EquationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ai_result = await explain_math_equation(payload.equation, payload.context or "")
    material = LearningMaterial(
        user_id=current_user.id,
        title=f"Equation: {payload.equation[:60]}",
        file_type="EQUATION",
        file_location=None,
        material_category="Equation",
        processing_status="completed",
        is_saved=True
    )
    db.add(material)
    db.flush()

    explanation = AIExplanation(
        material_id=material.id,
        extracted_text=ai_result["extracted_text"],
        generated_explanation=ai_result["generated_explanation"],
        audio_script=ai_result["audio_script"],
        confidence_information=ai_result["confidence_information"],
        processing_time_ms=ai_result["processing_time_ms"]
    )
    db.add(explanation)
    db.flush()

    audio_lesson = AudioLesson(
        explanation_id=explanation.id,
        audio_location="tts-ready",
        duration="01:10"
    )
    db.add(audio_lesson)
    db.commit()
    db.refresh(material)
    return material

@router.get("/api/materials", response_model=List[MaterialOut])
def list_materials(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(LearningMaterial)
        .filter(LearningMaterial.user_id == current_user.id)
        .order_by(LearningMaterial.created_at.desc())
        .all()
    )

@router.get("/api/materials/{material_id}", response_model=MaterialOut)
def get_material(material_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    mat = db.query(LearningMaterial).filter(
        LearningMaterial.id == material_id,
        LearningMaterial.user_id == current_user.id
    ).first()
    if not mat:
        raise HTTPException(status_code=404, detail="Learning material not found.")
    return mat

@router.post("/api/materials/{material_id}/reanalyze-image", response_model=MaterialOut)
async def reanalyze_saved_image(material_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    material = db.query(LearningMaterial).filter(
        LearningMaterial.id == material_id,
        LearningMaterial.user_id == current_user.id
    ).first()
    if not material or not material.explanation:
        raise HTTPException(status_code=404, detail="Saved image explanation not found.")
    if material.file_type.lower() not in ALLOWED_IMAGE_EXTS or not material.file_location:
        raise HTTPException(status_code=400, detail="Only saved image lessons can be analyzed again.")

    filename = os.path.basename(material.file_location)
    image_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.isfile(image_path):
        raise HTTPException(status_code=404, detail="The saved image file is no longer available. Upload it again.")
    with open(image_path, "rb") as image_file:
        image_bytes = image_file.read()
    ai_result = await analyze_educational_image(
        filename=material.title,
        file_bytes=image_bytes,
        mime_type=mimetypes.guess_type(filename)[0] or "image/jpeg",
    )
    material.explanation.extracted_text = ai_result["extracted_text"]
    material.explanation.generated_explanation = ai_result["generated_explanation"]
    material.explanation.audio_script = ai_result["audio_script"]
    material.explanation.confidence_information = ai_result["confidence_information"]
    material.explanation.processing_time_ms = ai_result["processing_time_ms"]
    db.commit()
    db.refresh(material)
    return material

@router.patch("/api/materials/{material_id}", response_model=MaterialOut)
def rename_material(
    material_id: int,
    payload: MaterialRename,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    mat = db.query(LearningMaterial).filter(
        LearningMaterial.id == material_id,
        LearningMaterial.user_id == current_user.id
    ).first()
    if not mat:
        raise HTTPException(status_code=404, detail="Learning material not found.")
    mat.title = payload.title.strip()
    db.commit()
    db.refresh(mat)
    return mat

@router.delete("/api/materials/{material_id}")
def delete_material(material_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    mat = db.query(LearningMaterial).filter(
        LearningMaterial.id == material_id,
        LearningMaterial.user_id == current_user.id
    ).first()
    if not mat:
        raise HTTPException(status_code=404, detail="Learning material not found.")
    db.delete(mat)
    db.commit()
    return {"message": "Learning material deleted permanently."}
