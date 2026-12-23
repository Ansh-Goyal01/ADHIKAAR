"""Retrieval result type, kept free of the vector-search libraries.

The pipeline state refers to this type on every import. Defining it beside the
Chroma/embedding code made importing the rules engine load ~145 MB of libraries
that a verdict never uses.
"""

from pydantic import BaseModel


class RetrievedChunk(BaseModel):
    chunk_id: str
    scheme_id: str
    scheme_name: str
    short_name: str
    section: str
    text: str
    source_url: str
    score: float
