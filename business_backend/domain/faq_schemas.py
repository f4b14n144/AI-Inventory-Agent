"""
FAQ and Document data models for tenant-specific content.
"""

from pydantic import BaseModel, Field


class FAQResponses(BaseModel):
    """Standard responses for common patterns."""

    greeting: str = ""
    farewell: str = ""
    gratitude: str = ""
    assistant_info: str = ""
    help_request: str = ""


class FAQItemData(BaseModel):
    """Individual FAQ item."""

    question: str
    patterns: list[str] = Field(default_factory=list)
    answer: str
    category: str = ""


class FAQData(BaseModel):
    """Complete FAQ data structure for a tenant."""

    greeting_patterns: list[str] = Field(default_factory=list)
    farewell_patterns: list[str] = Field(default_factory=list)
    gratitude_patterns: list[str] = Field(default_factory=list)
    assistant_info_patterns: list[str] = Field(default_factory=list)
    help_request_patterns: list[str] = Field(default_factory=list)
    responses: FAQResponses = Field(default_factory=FAQResponses)
    faq_items: list[FAQItemData] = Field(default_factory=list)


class DocumentChunk(BaseModel):
    """A chunk of document content for context."""

    content: str
    category: str = ""
    metadata: dict = Field(default_factory=dict)
