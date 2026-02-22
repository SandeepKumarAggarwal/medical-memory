from elasticsearch import AsyncElasticsearch

es = AsyncElasticsearch([{"host": "localhost", "port": 9200, "scheme": "http"}])

MEMBERS_INDEX = "mm_members"
MEDICINES_INDEX = "mm_medicines"
VISITS_INDEX = "mm_visits"

INITIAL_MEMBERS = [
    {
        "id": "sandeep",
        "name": "Sandeep Kumar Aggarwal",
        "dateOfBirth": "1984-01-01",
        "relationship": "Self",
    },
    {
        "id": "rashmi",
        "name": "Rashmi Singh",
        "dateOfBirth": "1985-01-01",
        "relationship": "Wife",
    },
    {
        "id": "reyansh",
        "name": "Reyansh Aggarwal",
        "dateOfBirth": "2014-01-01",
        "relationship": "Son",
    },
]


async def init_indices():
    """Create Elasticsearch indices with mappings and seed family members."""
    # Members index
    if not await es.indices.exists(index=MEMBERS_INDEX):
        await es.indices.create(
            index=MEMBERS_INDEX,
            body={
                "mappings": {
                    "properties": {
                        "id": {"type": "keyword"},
                        "name": {"type": "text", "fields": {"keyword": {"type": "keyword"}}},
                        "dateOfBirth": {"type": "date"},
                        "relationship": {"type": "keyword"},
                    }
                }
            },
        )

    # Medicines index
    if not await es.indices.exists(index=MEDICINES_INDEX):
        await es.indices.create(
            index=MEDICINES_INDEX,
            body={
                "mappings": {
                    "properties": {
                        "memberId": {"type": "keyword"},
                        "memberName": {"type": "text"},
                        "name": {"type": "text", "fields": {"keyword": {"type": "keyword"}}},
                        "dosage": {"type": "text"},
                        "frequency": {"type": "text"},
                        "reason": {"type": "text"},
                        "startDate": {"type": "date"},
                        "endDate": {"type": "date"},
                        "status": {"type": "keyword"},
                        "prescribedBy": {"type": "text"},
                        "notes": {"type": "text"},
                        "imageUrls": {"type": "keyword"},
                        "createdAt": {"type": "date"},
                    }
                }
            },
        )

    # Visits index
    if not await es.indices.exists(index=VISITS_INDEX):
        await es.indices.create(
            index=VISITS_INDEX,
            body={
                "mappings": {
                    "properties": {
                        "memberId": {"type": "keyword"},
                        "memberName": {"type": "text"},
                        "doctorName": {"type": "text"},
                        "specialty": {"type": "text"},
                        "visitDate": {"type": "date"},
                        "reason": {"type": "text"},
                        "diagnosis": {"type": "text"},
                        "notes": {"type": "text"},
                        "followUpDate": {"type": "date"},
                        "imageUrls": {"type": "keyword"},
                        "createdAt": {"type": "date"},
                    }
                }
            },
        )

    # Seed members
    for member in INITIAL_MEMBERS:
        existing = await es.exists(index=MEMBERS_INDEX, id=member["id"])
        if not existing:
            await es.index(index=MEMBERS_INDEX, id=member["id"], body=member)

    await es.indices.refresh(index=f"{MEMBERS_INDEX},{MEDICINES_INDEX},{VISITS_INDEX}")
    return {"status": "ok", "message": "Indices created and members seeded"}
