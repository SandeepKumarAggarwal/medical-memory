from fastapi import APIRouter
from es_client import es, MEMBERS_INDEX, init_indices

router = APIRouter()


@router.post("/init")
async def initialize():
    """Create indices and seed family members. Run once on first setup."""
    return await init_indices()


@router.get("/members")
async def list_members():
    result = await es.search(
        index=MEMBERS_INDEX,
        body={"query": {"match_all": {}}, "size": 100, "sort": [{"relationship": "asc"}]},
    )
    members = [{"id": hit["_id"], **hit["_source"]} for hit in result["hits"]["hits"]]
    return members


@router.get("/members/{member_id}")
async def get_member(member_id: str):
    result = await es.get(index=MEMBERS_INDEX, id=member_id)
    return {"id": result["_id"], **result["_source"]}
