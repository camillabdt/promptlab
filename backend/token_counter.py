import tiktoken

# Using cl100k_base encoding (GPT-4 compatible, good approximation for most LLMs)
_enc = tiktoken.get_encoding("cl100k_base")


def count_tokens(text: str) -> int:
    return len(_enc.encode(text))


def token_diff_summary(original: str, revised: str) -> dict:
    original_tokens = count_tokens(original)
    revised_tokens = count_tokens(revised)
    diff = original_tokens - revised_tokens
    pct = round((diff / original_tokens) * 100, 1) if original_tokens > 0 else 0

    return {
        "original_tokens": original_tokens,
        "revised_tokens": revised_tokens,
        "saved_tokens": diff,
        "saved_percent": pct,
        "direction": "reduced" if diff > 0 else "increased" if diff < 0 else "same"
    }
