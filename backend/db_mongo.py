import os
from functools import lru_cache

from pymongo import MongoClient


@lru_cache(maxsize=1)
def get_mongo_client() -> MongoClient:
    uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    return MongoClient(uri)


def get_db():
    db_name = os.getenv("MONGODB_DB", "career_xpert")
    return get_mongo_client()[db_name]

