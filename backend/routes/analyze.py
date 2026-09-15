from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from groq_service import analyze_prompt
from token_counter import count_tokens

router = APIRouter()


class AnalyzeRequest(BaseModel):
    prompt: str


class AnalyzeResponse(BaseModel):
    level: str
    score: int
    token_count: int
    criteria: dict
    feedback: list[str]
    tip: str


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(body: AnalyzeRequest):
    if not body.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt não pode estar vazio.")

    try:
        result = analyze_prompt(body.prompt)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao analisar com LLM: {str(e)}")

    token_count = count_tokens(body.prompt)

    return AnalyzeResponse(
        level=result["level"],
        score=result["score"],
        token_count=token_count,
        criteria=result["criteria"],
        feedback=result["feedback"],
        tip=result["tip"],
    )
