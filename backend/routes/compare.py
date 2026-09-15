import difflib
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from groq_service import analyze_prompt
from token_counter import count_tokens, token_diff_summary

router = APIRouter()


class CompareRequest(BaseModel):
    original: str
    revised: str


@router.post("/compare")
async def compare(body: CompareRequest):
    if not body.original.strip() or not body.revised.strip():
        raise HTTPException(status_code=400, detail="Ambos os prompts são obrigatórios.")

    # Token diff
    token_summary = token_diff_summary(body.original, body.revised)

    # Text diff (line by line)
    original_lines = body.original.splitlines(keepends=True)
    revised_lines = body.revised.splitlines(keepends=True)
    diff = list(difflib.unified_diff(
        original_lines,
        revised_lines,
        fromfile="original",
        tofile="revisado",
        lineterm=""
    ))

    # Analyze both versions
    try:
        original_analysis = analyze_prompt(body.original)
        revised_analysis = analyze_prompt(body.revised)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao analisar prompts: {str(e)}")

    score_gain = revised_analysis["score"] - original_analysis["score"]

    return {
        "token_summary": token_summary,
        "diff_lines": diff,
        "original_analysis": {
            "level": original_analysis["level"],
            "score": original_analysis["score"],
            "token_count": count_tokens(body.original),
        },
        "revised_analysis": {
            "level": revised_analysis["level"],
            "score": revised_analysis["score"],
            "token_count": count_tokens(body.revised),
        },
        "score_gain": score_gain,
        "revised_feedback": revised_analysis["feedback"],
        "revised_tip": revised_analysis["tip"],
    }
