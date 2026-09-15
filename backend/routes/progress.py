from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

LEVELS = [
    {"level": 1, "name": "Iniciante",       "min_xp": 0,    "color": "#6B7280"},
    {"level": 2, "name": "Aprendiz",        "min_xp": 100,  "color": "#3B82F6"},
    {"level": 3, "name": "Praticante",      "min_xp": 250,  "color": "#8B5CF6"},
    {"level": 4, "name": "Eficiente",       "min_xp": 500,  "color": "#F59E0B"},
    {"level": 5, "name": "Especialista",    "min_xp": 900,  "color": "#10B981"},
    {"level": 6, "name": "Mestre de Prompt","min_xp": 1500, "color": "#EF4444"},
]

ACHIEVEMENTS = [
    {"id": "first_green",    "name": "Primeiro Verde",       "desc": "Obtenha sua primeira sinaleira verde",          "xp": 25},
    {"id": "token_saver",    "name": "Economizador",         "desc": "Reduza 30%+ de tokens em uma comparação",       "xp": 50},
    {"id": "streak_3",       "name": "Consistente",          "desc": "Use a plataforma por 3 dias seguidos",          "xp": 75},
    {"id": "perfect_score",  "name": "Prompt Perfeito",      "desc": "Obtenha score 90+ em uma análise",              "xp": 100},
    {"id": "challenger",     "name": "Desafiador",           "desc": "Complete 3 desafios",                           "xp": 80},
    {"id": "all_challenges", "name": "Mestre dos Desafios",  "desc": "Complete todos os desafios disponíveis",        "xp": 200},
]


def get_level_info(xp: int) -> dict:
    current = LEVELS[0]
    for lvl in LEVELS:
        if xp >= lvl["min_xp"]:
            current = lvl
    next_lvl = next((l for l in LEVELS if l["min_xp"] > xp), None)
    xp_to_next = (next_lvl["min_xp"] - xp) if next_lvl else 0
    progress_pct = 0
    if next_lvl:
        span = next_lvl["min_xp"] - current["min_xp"]
        progress_pct = round(((xp - current["min_xp"]) / span) * 100, 1)
    return {
        "current_level": current,
        "next_level": next_lvl,
        "xp_to_next": xp_to_next,
        "progress_percent": progress_pct,
    }


class XPRequest(BaseModel):
    xp: int


@router.post("/progress/level")
def calculate_level(body: XPRequest):
    return get_level_info(body.xp)


@router.get("/progress/achievements")
def list_achievements():
    return {"achievements": ACHIEVEMENTS}


@router.get("/progress/levels")
def list_levels():
    return {"levels": LEVELS}
