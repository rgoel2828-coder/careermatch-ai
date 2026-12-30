
import io
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pypdf import PdfReader

from .ats import ats_check, roles
from .matching import analyse


# Initialize FastAPI
app = FastAPI(title="CareerMatch AI")


# Allow React frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Health check route
@app.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "CareerMatch AI"
    }


# Resume analysis route
@app.post("/analyze")
async def analyze(
    resume: UploadFile = File(...),
    job: str = Form(...)
):
    # Read resume with 5 MB limit
    data = await resume.read(5 * 1024 * 1024 + 1)

    if len(data) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="The PDF is over 5 MB."
        )

    # Validate PDF
    if not data.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="This is not a real PDF."
        )

    # Validate job description
    if not 30 <= len(job.strip()) <= 10000:
        raise HTTPException(
            status_code=400,
            detail="Paste a job description of 30 to 10,000 characters."
        )

    # Extract resume text
    try:
        pages = PdfReader(io.BytesIO(data)).pages

        page_count = len(pages)

        text = "\n".join(
            page.extract_text() or ""
            for page in pages[:10]
        )

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Could not read this PDF. It may be damaged or password protected."
        )

    # Check extracted text
    if len(text.strip()) < 50:
        raise HTTPException(
            status_code=400,
            detail="No text found. Scanned image resumes are not supported yet."
        )

    # Analyze resume against job description
    result = analyse(text, job)

    if result is None:
        raise HTTPException(
            status_code=400,
            detail="No known skills found in the job description."
        )

    # ATS score and recommended roles
    result["ats"] = ats_check(text, page_count, result)
    result["roles"] = roles(text)

    return result


# Built React app, present only in the Docker image
STATIC = Path(__file__).resolve().parent.parent / "static"

if STATIC.is_dir():
    app.mount("/assets", StaticFiles(directory=STATIC / "assets"))

    # Registered last so the API routes above take precedence
    @app.get("/{path:path}")
    def frontend(path: str):
        return FileResponse(STATIC / "index.html")
else:
    @app.get("/")
    def home():
        return {
            "message": "CareerMatch AI Backend is running!",
            "status": "success"
        }
