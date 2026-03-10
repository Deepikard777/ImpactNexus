from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import TextLoader
from langchain_core.documents import Document
from config import settings
import os
import glob

# Initialize embeddings
embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2",
    model_kwargs={"device": "cpu"},
    cache_folder="C:/Users/DEEPIKA/.cache/huggingface"
)

_vector_store = None


def get_vector_store() -> Chroma:
    global _vector_store

    # If already loaded, return it
    if _vector_store is not None:
        return _vector_store

    persist_path = settings.CHROMA_DB_PATH

    # Ensure chroma directory exists
    os.makedirs(persist_path, exist_ok=True)

    # If database already exists, load it
    if os.listdir(persist_path):
        _vector_store = Chroma(
            persist_directory=persist_path,
            embedding_function=embeddings,
            collection_name="tax_knowledge"
        )
        return _vector_store

    # Load knowledge base documents
    docs = []
    for f in glob.glob("knowledge_base/*.txt"):
        loader = TextLoader(f, encoding="utf-8")
        docs.extend(loader.load())

    # If no docs found, initialize empty store
    if not docs:
        _vector_store = Chroma(
            persist_directory=persist_path,
            embedding_function=embeddings,
            collection_name="tax_knowledge"
        )
        return _vector_store

    # Split documents into chunks
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200
    )

    chunks = splitter.split_documents(docs)

    # Create vector store
    _vector_store = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=persist_path,
        collection_name="tax_knowledge"
    )

    # Save vectors
    _vector_store.persist()

    return _vector_store


def add_document_to_store(text: str, metadata: dict = {}):
    """Add OCR extracted documents to vector store"""

    store = get_vector_store()

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=150
    )

    chunks = splitter.create_documents(
        [text],
        metadatas=[metadata]
    )

    store.add_documents(chunks)

    # Save after adding
    store.persist()