from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, LearningMaterial, Question, UserFeedback, UserPreference
from ..schemas import QuestionRequest, FeedbackCreate, PreferenceUpdate, PreferenceOut, TextTranslationRequest, SpeechSynthesisRequest
from ..auth import get_current_user
from ..ai_engine import answer_followup_question, translate_learning_text, generate_speech_audio

router = APIRouter(tags=["Interaction, Audio & Settings"])

@router.post("/api/audio/synthesize")
async def synthesize_localized_speech(payload: SpeechSynthesisRequest, current_user: User = Depends(get_current_user)):
    translated = await translate_learning_text(payload.text, payload.language)
    if not translated:
        raise HTTPException(status_code=503, detail="Could not translate this text for speech.")
    audio = await generate_speech_audio(translated)
    if not audio:
        raise HTTPException(status_code=503, detail="The selected-language voice is temporarily unavailable.")
    return Response(content=audio, media_type="audio/wav", headers={"Cache-Control": "private, no-store"})

@router.post("/api/ai/translate-text")
async def translate_text(payload: TextTranslationRequest, current_user: User = Depends(get_current_user)):
    translated = await translate_learning_text(payload.text, payload.language)
    if not translated:
        raise HTTPException(status_code=503, detail="Lesson translation is unavailable. Check the AI service configuration and try again.")
    return {"translated_text": translated, "language": payload.language}

@router.post("/api/ai/ask-question")
async def ask_eduecho(
    payload: QuestionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    mat_title = ""
    mat_context = ""
    if payload.material_id:
        mat = db.query(LearningMaterial).filter(
            LearningMaterial.id == payload.material_id,
            LearningMaterial.user_id == current_user.id
        ).first()
        if not mat:
            raise HTTPException(status_code=404, detail="Referenced learning material not found.")
        mat_title = mat.title
        if mat.explanation:
            mat_context = mat.explanation.generated_explanation

    ai_reply = await answer_followup_question(payload.question, mat_title, mat_context)
    record = Question(
        user_id=current_user.id,
        material_id=payload.material_id,
        question=payload.question,
        ai_response=ai_reply
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return {
        "id": record.id,
        "material_id": record.material_id,
        "question": record.question,
        "ai_response": record.ai_response,
        "created_at": record.created_at
    }

@router.get("/api/ai/questions")
def get_question_history(material_id: int = None, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    q = db.query(Question).filter(Question.user_id == current_user.id)
    if material_id:
        q = q.filter(Question.material_id == material_id)
    return q.order_by(Question.created_at.asc()).all()

@router.post("/api/audio/generate")
def generate_audio_metadata(material_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    mat = db.query(LearningMaterial).filter(
        LearningMaterial.id == material_id,
        LearningMaterial.user_id == current_user.id
    ).first()
    if not mat or not mat.explanation:
        raise HTTPException(status_code=404, detail="Explanation not found for audio synthesis.")
    return {
        "material_id": mat.id,
        "title": mat.title,
        "audio_script": mat.explanation.audio_script,
        "status": "ready"
    }

@router.get("/api/audio/{material_id}")
def get_audio_lesson(material_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return generate_audio_metadata(material_id, current_user, db)

@router.post("/api/feedback")
def submit_feedback(payload: FeedbackCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    fb = UserFeedback(
        user_id=current_user.id,
        material_id=payload.material_id,
        feedback_type=payload.feedback_type,
        feedback_message=payload.feedback_message
    )
    db.add(fb)
    db.commit()
    db.refresh(fb)
    return {"id": fb.id, "message": "Thank you! Your accessibility and accuracy report has been logged."}

@router.get("/api/feedback/history")
def feedback_history(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(UserFeedback).filter(UserFeedback.user_id == current_user.id).order_by(UserFeedback.created_at.desc()).all()

@router.get("/api/users/preferences", response_model=PreferenceOut)
def get_preferences(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    prefs = db.query(UserPreference).filter(UserPreference.user_id == current_user.id).first()
    if not prefs:
        prefs = UserPreference(user_id=current_user.id)
        db.add(prefs)
        db.commit()
        db.refresh(prefs)
    return prefs

@router.put("/api/users/preferences", response_model=PreferenceOut)
def update_preferences(payload: PreferenceUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    prefs = db.query(UserPreference).filter(UserPreference.user_id == current_user.id).first()
    if not prefs:
        prefs = UserPreference(user_id=current_user.id)
        db.add(prefs)

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(prefs, field, value)

    db.commit()
    db.refresh(prefs)
    return prefs
