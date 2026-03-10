import pytesseract
from PIL import Image, ImageEnhance, ImageFilter
from pdf2image import convert_from_path
import re
from pathlib import Path

# Windows Tesseract path
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

# Poppler path for Windows (REQUIRED for pdf2image)
POPPLER_PATH = r"C:\poppler\Library\bin"


def preprocess_image(image: Image.Image) -> Image.Image:
    """Enhance image quality for better OCR accuracy"""
    image = image.convert("L")  # grayscale
    image = ImageEnhance.Contrast(image).enhance(2.0)
    image = image.filter(ImageFilter.SHARPEN)
    image = image.point(lambda x: 0 if x < 140 else 255)
    return image


def extract_text_from_file(file_path: str) -> str:
    """Extract text from PDF or image"""
    ext = Path(file_path).suffix.lower()
    all_text = []

    try:
        # PDF Processing
        if ext == ".pdf":
            images = convert_from_path(
                file_path,
                dpi=300,
                poppler_path=POPPLER_PATH
            )

            for img in images:
                processed = preprocess_image(img)

                text = pytesseract.image_to_string(
                    processed,
                    config="--oem 3 --psm 6 -l eng"
                )

                all_text.append(text)

        # Image Processing
        else:
            image = Image.open(file_path)
            processed = preprocess_image(image)

            text = pytesseract.image_to_string(
                processed,
                config="--oem 3 --psm 6 -l eng"
            )

            all_text.append(text)

    except Exception as e:
        print("OCR ERROR:", e)

    return "\n".join(all_text)


def clean_number(val: str):
    """Convert extracted numbers safely"""
    try:
        return float(val.replace(",", "").strip())
    except:
        return val


def parse_form16(text: str) -> dict:
    """Extract structured data from Form16 text"""

    patterns = {
        "gross_salary": r"(?:Gross Salary|Total Income)\s*[:\-]?\s*₹?\s*([\d,]+)",
        "basic_salary": r"(?:Basic Salary|Basic)\s*[:\-]?\s*₹?\s*([\d,]+)",
        "hra": r"(?:HRA|House Rent Allowance)\s*[:\-]?\s*₹?\s*([\d,]+)",
        "tds_deducted": r"(?:TDS|Tax Deducted)\s*[:\-]?\s*₹?\s*([\d,]+)",
        "professional_tax": r"(?:Professional Tax|Prof Tax)\s*[:\-]?\s*₹?\s*([\d,]+)",
        "section80c": r"(?:80C|Section 80C)\s*[:\-]?\s*₹?\s*([\d,]+)",
        "pan_number": r"PAN\s*[:\-]?\s*([A-Z]{5}[0-9]{4}[A-Z])",
        "employer_name": r"(?:Name of Employer|Employer)\s*[:\-]?\s*([A-Za-z\s]+)",
        "financial_year": r"(?:Financial Year|FY|Assessment Year)\s*[:\-]?\s*(20\d{2}-\d{2,4})",
        "net_taxable_income": r"(?:Net Taxable Income|Taxable Income)\s*[:\-]?\s*₹?\s*([\d,]+)",
    }

    result = {}

    for key, pattern in patterns.items():
        match = re.search(pattern, text, re.IGNORECASE)

        if match:
            value = match.group(1).strip()

            if key in [
                "gross_salary",
                "basic_salary",
                "hra",
                "tds_deducted",
                "professional_tax",
                "section80c",
                "net_taxable_income",
            ]:
                result[key] = clean_number(value)
            else:
                result[key] = value

    return result


def parse_receipt(text: str) -> dict:
    """Extract amount and date from receipts"""

    amount_match = re.search(
        r"(?:Total|Amount|Rs\.?|₹)\s*([\d,]+(?:\.\d{2})?)", text, re.IGNORECASE
    )

    date_match = re.search(
        r"(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})", text
    )

    amount = 0
    if amount_match:
        amount = clean_number(amount_match.group(1))

    date = ""
    if date_match:
        date = date_match.group(1)

    return {
        "amount": amount,
        "date": date,
    }


def process_document(file_path: str, doc_type: str) -> dict:
    """Complete OCR pipeline"""

    raw_text = extract_text_from_file(file_path)

    extracted = {}

    if doc_type == "form16":
        extracted = parse_form16(raw_text)

    elif doc_type in ["receipt", "invoice"]:
        extracted = parse_receipt(raw_text)

    return {
        "raw_text": raw_text[:2000],  # limit stored text
        "extracted_data": extracted,
        "doc_type": doc_type,
    }