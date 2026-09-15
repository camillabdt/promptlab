from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

CHALLENGES = [
    {
        "id": 1,
        "level": "iniciante",
        "title": "Objetivo claro",
        "description": "Reescreva o prompt abaixo para que o objetivo fique explícito na primeira frase.",
        "starter_prompt": "Me fala sobre Python",
        "goal": "Obtenha score >= 70 com um prompt que defina claramente o que você quer aprender.",
        "xp_reward": 30,
        "token_target": None,
    },
    {
        "id": 2,
        "level": "iniciante",
        "title": "Menos é mais",
        "description": "Este prompt tem contexto excessivo. Reduza em pelo menos 30% os tokens sem perder qualidade.",
        "starter_prompt": "Olá, eu sou estudante de computação e estou no terceiro semestre, faço a disciplina de algoritmos e estou tendo dificuldade com recursão. Já tentei ler o livro, já assisti vídeos no YouTube, mas ainda não entendo direito. Você poderia me explicar o que é recursão de uma forma bem detalhada e com exemplos em Python para que eu possa entender melhor esse conceito que é muito importante para a minha formação acadêmica?",
        "goal": "Reduza o prompt em 30%+ de tokens e mantenha score >= 65.",
        "xp_reward": 50,
        "token_target": 30,
    },
    {
        "id": 3,
        "level": "iniciante",
        "title": "Formato da saída",
        "description": "Adicione ao prompt uma instrução clara sobre o formato da resposta esperada.",
        "starter_prompt": "Explique o que é uma API REST",
        "goal": "Inclua no prompt o formato desejado (lista, tabela, passo a passo etc.) e alcance score >= 75.",
        "xp_reward": 40,
        "token_target": None,
    },
    {
        "id": 4,
        "level": "intermediário",
        "title": "Contexto relevante",
        "description": "Reescreva o prompt incluindo apenas o contexto necessário — sem informações irrelevantes.",
        "starter_prompt": "Preciso de ajuda com meu código. Tenho vários arquivos no projeto mas o principal é o main.py. Também tenho um requirements.txt. Uso Python 3.11. Meu computador é um Mac. O erro acontece quando rodo o programa. Aparece um erro de tipo. Pode me ajudar?",
        "goal": "Forneça contexto suficiente e específico com score >= 80.",
        "xp_reward": 60,
        "token_target": None,
    },
    {
        "id": 5,
        "level": "intermediário",
        "title": "Instruções específicas",
        "description": "Transforme um prompt vago em um com instruções acionáveis e específicas.",
        "starter_prompt": "Me ajuda a estudar para a prova",
        "goal": "Especifique matéria, formato de estudo e nível de detalhe. Alcance score >= 80.",
        "xp_reward": 60,
        "token_target": None,
    },
    {
        "id": 6,
        "level": "intermediário",
        "title": "Decomposição de tarefa",
        "description": "Divida uma tarefa complexa em um prompt estruturado com etapas claras.",
        "starter_prompt": "Crie um sistema de login para minha aplicação web",
        "goal": "Estruture o prompt com contexto, requisitos e etapas. Score >= 82.",
        "xp_reward": 70,
        "token_target": None,
    },
    {
        "id": 7,
        "level": "avançado",
        "title": "Otimização máxima",
        "description": "Obtenha score >= 90 usando no máximo 60 tokens.",
        "starter_prompt": "Escreva um prompt eficiente para pedir uma explicação de Big O notation com exemplos em Python.",
        "goal": "Score >= 90 com até 60 tokens.",
        "xp_reward": 100,
        "token_target": 60,
    },
    {
        "id": 8,
        "level": "avançado",
        "title": "Few-shot prompting",
        "description": "Use exemplos no prompt (few-shot) para guiar a resposta da IA com mais precisão.",
        "starter_prompt": "Classifique se o texto é positivo ou negativo",
        "goal": "Adicione 2-3 exemplos ao prompt e alcance score >= 88.",
        "xp_reward": 90,
        "token_target": None,
    },
]


@router.get("/challenges")
def get_challenges():
    return {"challenges": CHALLENGES}


@router.get("/challenges/{challenge_id}")
def get_challenge(challenge_id: int):
    ch = next((c for c in CHALLENGES if c["id"] == challenge_id), None)
    if not ch:
        return {"error": "Desafio não encontrado"}
    return ch
