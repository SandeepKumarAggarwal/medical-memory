import json
import anthropic
from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from es_client import es, MEMBERS_INDEX, MEDICINES_INDEX, VISITS_INDEX
from models import ChatRequest

router = APIRouter()

claude = anthropic.AsyncAnthropic()

SYSTEM_PROMPT = """You are a helpful medical memory assistant for the Aggarwal family. \
You have access to the family's complete medical records including all medicines and doctor visits. \
Answer questions clearly and concisely. When referencing records, mention relevant dates, doctor names, and medicine names. \
Do NOT give any medical advice — only report what is stored in the records. \
If information is not in the records, say so clearly."""


async def fetch_all_context() -> dict:
    members_res = await es.search(
        index=MEMBERS_INDEX, body={"query": {"match_all": {}}, "size": 100}
    )
    medicines_res = await es.search(
        index=MEDICINES_INDEX, body={"query": {"match_all": {}}, "size": 500}
    )
    visits_res = await es.search(
        index=VISITS_INDEX, body={"query": {"match_all": {}}, "size": 500}
    )

    return {
        "members": [
            {"id": h["_id"], **h["_source"]} for h in members_res["hits"]["hits"]
        ],
        "medicines": [
            {"id": h["_id"], **h["_source"]} for h in medicines_res["hits"]["hits"]
        ],
        "visits": [
            {"id": h["_id"], **h["_source"]} for h in visits_res["hits"]["hits"]
        ],
    }


async def generate_stream(messages: list, context: dict):
    context_text = json.dumps(context, indent=2, default=str)
    system = f"{SYSTEM_PROMPT}\n\nCurrent family medical records:\n{context_text}"

    async with claude.messages.stream(
        model="claude-opus-4-6",
        max_tokens=2048,
        thinking={"type": "adaptive"},
        system=system,
        messages=messages,
    ) as stream:
        async for text in stream.text_stream:
            yield f"data: {json.dumps({'text': text})}\n\n"

    yield "data: [DONE]\n\n"


@router.post("/chat")
async def chat(request: ChatRequest):
    context = await fetch_all_context()
    messages = [{"role": m.role, "content": m.content} for m in request.messages]

    return StreamingResponse(
        generate_stream(messages, context),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
