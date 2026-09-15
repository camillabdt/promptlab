import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()
api_key = os.environ.get("GROQ_API_KEY")
client = Groq(api_key=api_key)


SYSTEM_PROMPT = """Você é um avaliador especialista em Engenharia de Prompt.
Sua tarefa é analisar prompts escritos por estudantes e retornar uma avaliação estruturada.

Avalie os seguintes critérios (cada um de 0 a 100):
1. clarity: O objetivo do prompt está claro e bem definido?
2. context: O contexto fornecido é relevante e suficiente (nem excessivo, nem insuficiente)?
3. format: O prompt especifica o formato de saída esperado?
4. conciseness: O prompt é conciso, sem redundâncias ou informações desnecessárias?
5. specificity: O prompt tem instruções específicas e acionáveis?

Regras para o nível geral:
- "green" se score_geral >= 75
- "yellow" se score_geral entre 40 e 74
- "red" se score_geral < 40

Retorne APENAS um JSON válido, sem texto adicional, no formato:
{
  "level": "green" | "yellow" | "red",
  "score": <número de 0 a 100>,
  "criteria": {
    "clarity": <0-100>,
    "context": <0-100>,
    "format": <0-100>,
    "conciseness": <0-100>,
    "specificity": <0-100>
  },
  "feedback": [
    "<ponto positivo ou negativo específico>",
    "<ponto positivo ou negativo específico>",
    "<sugestão de melhoria concreta>"
  ],
  "tip": "<uma dica curta e prática para melhorar o prompt>"
}"""


def analyze_prompt(prompt_text: str) -> dict:
    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Analise este prompt:\n\n{prompt_text}"}
        ],
        temperature=0.3,
        max_tokens=800,
    )

    raw = response.choices[0].message.content.strip()

    # Remove markdown code blocks if present
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()

    return json.loads(raw)
