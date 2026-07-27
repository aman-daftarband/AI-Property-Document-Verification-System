import os
import re
import io
import numpy as np
from PIL import Image
from services.preprocessing import preprocess_image, preprocess_numpy_image


class OCRService:
    """
    OCR Service that extracts text from PDF and image files.
    Uses pdfplumber for PDFs and pytesseract for images.
    Falls back gracefully if Tesseract is not installed.
    """

    def extract(self, file_path: str, mime_type: str) -> dict:
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")

        if mime_type == 'application/pdf':
            return self._extract_from_pdf(file_path)
        elif mime_type in ('image/jpeg', 'image/png', 'image/jpg'):
            return self._extract_from_image(file_path)
        else:
            raise ValueError(f"Unsupported file type: {mime_type}")

    def _extract_from_pdf(self, file_path: str) -> dict:
        raw_text = ''
        page_count = 0

        try:
            import pdfplumber
            with pdfplumber.open(file_path) as pdf:
                page_count = len(pdf.pages)
                for page in pdf.pages:
                    text = page.extract_text()
                    if text:
                        raw_text += text + '\n'
        except ImportError:
            pass

        # Fallback to PyPDF2
        if not raw_text.strip():
            try:
                import PyPDF2
                with open(file_path, 'rb') as f:
                    reader = PyPDF2.PdfReader(f)
                    page_count = len(reader.pages)
                    for page in reader.pages:
                        text = page.extract_text()
                        if text:
                            raw_text += text + '\n'
            except ImportError:
                raw_text = '[PDF text extraction unavailable - install pdfplumber]'

        # Fallback to OCR if PDF is scanned (no text)
        if not raw_text.strip() and page_count > 0:
            try:
                raw_text = self._ocr_pdf_pages(file_path)
            except Exception:
                raw_text = '[Scanned PDF - OCR could not extract text]'

        extracted_fields = self._extract_structured_fields(raw_text)
        return {
            'raw_text': raw_text.strip(),
            'page_count': page_count or 1,
            'confidence': self._estimate_confidence(raw_text),
            'extracted_fields': extracted_fields
        }

    def _extract_from_image(self, file_path: str) -> dict:
        raw_text = ''
        confidence = 0.0

        try:
            import pytesseract

            # Apply image preprocessing
            preprocessed_np = preprocess_image(file_path)
            if preprocessed_np is not None:
                img = Image.fromarray(preprocessed_np)
            else:
                img = Image.open(file_path)

            # Try to get confidence data
            try:
                data = pytesseract.image_to_data(img, output_type=pytesseract.Output.DICT)
                confs = [int(c) for c in data['conf'] if str(c) != '-1']
                confidence = sum(confs) / len(confs) if confs else 0.0
            except Exception:
                confidence = 75.0

            raw_text = pytesseract.image_to_string(img)
        except ImportError:
            raw_text = '[Tesseract OCR not installed - cannot extract image text]'
            confidence = 0.0
        except Exception as e:
            raw_text = f'[Image OCR error: {str(e)}]'
            confidence = 0.0

        extracted_fields = self._extract_structured_fields(raw_text)
        return {
            'raw_text': raw_text.strip(),
            'page_count': 1,
            'confidence': confidence,
            'extracted_fields': extracted_fields
        }

    def _ocr_pdf_pages(self, file_path: str) -> str:
        """Convert PDF pages to images, preprocess them, and run OCR."""
        raw_text = ''
        try:
            import fitz  # PyMuPDF
            import pytesseract

            doc = fitz.open(file_path)
            for page_num in range(min(len(doc), 10)):  # Limit to 10 pages
                page = doc.load_page(page_num)
                pix = page.get_pixmap(dpi=200)
                img_data = pix.tobytes("png")
                img = Image.open(io.BytesIO(img_data))
                
                # Apply preprocessing to PDF page image
                np_img = np.array(img.convert('L'))
                preprocessed = preprocess_numpy_image(np_img)
                img = Image.fromarray(preprocessed)

                text = pytesseract.image_to_string(img)
                raw_text += text + '\n'
        except ImportError:
            raise RuntimeError("PyMuPDF or pytesseract not available for scanned PDF OCR")
        return raw_text

    def _estimate_confidence(self, text: str) -> float:
        if not text or len(text.strip()) < 50:
            return 10.0
        # Simple heuristic based on readable character ratio
        total = len(text)
        readable = sum(1 for c in text if c.isalnum() or c in ' .,/-:')
        return min(99.0, (readable / total) * 100) if total > 0 else 0.0

    def _extract_structured_fields(self, text: str) -> dict:
        """Extract key property fields using regex patterns."""
        fields = {
            'owner_name': None,
            'property_address': None,
            'registration_number': None,
            'survey_number': None,
            'registration_date': None,
            'property_area': None,
            'authority_name': None
        }

        if not text:
            return fields

        # Owner Name patterns
        owner_patterns = [
            r'(?:owner|vendor|seller|purchaser|buyer|party)[:\s]+([A-Z][a-zA-Z\s]{3,50})',
            r'(?:name of owner|registered owner)[:\s]+([A-Z][a-zA-Z\s]{3,50})',
            r'(?:Sri|Smt|Mr|Mrs|Ms)\.?\s+([A-Z][a-zA-Z\s]{3,40})',
        ]
        for pattern in owner_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                fields['owner_name'] = match.group(1).strip()
                break

        # Registration Number patterns
        reg_patterns = [
            r'(?:registration no|reg\.?\s*no|document no)[.:\s]+([A-Z0-9/\-]{4,30})',
            r'(?:reg(?:istration)?\s*number)[:\s]+([A-Z0-9/\-]{4,30})',
        ]
        for pattern in reg_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                fields['registration_number'] = match.group(1).strip()
                break

        # Survey Number patterns
        survey_patterns = [
            r'(?:survey no|s\.no|survey number)[.:\s]+([0-9A-Z/\-]{2,20})',
            r'(?:plot no|plot number)[.:\s]+([0-9A-Z/\-]{2,20})',
        ]
        for pattern in survey_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                fields['survey_number'] = match.group(1).strip()
                break

        # Registration Date
        date_patterns = [
            r'(?:date of registration|registered on|registration date)[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
            r'(?:date)[:\s]+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
            r'(\d{1,2}(?:st|nd|rd|th)?\s+\w+\s+\d{4})',
        ]
        for pattern in date_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                fields['registration_date'] = match.group(1).strip()
                break

        # Property Area
        area_patterns = [
            r'(?:area|extent|total area|plot area)[:\s]+([\d,.]+\s*(?:sq\.?\s*(?:ft|mt|m|yards?)|acres?|cents?|guntas?))',
            r'([\d,.]+\s*(?:square feet|square meters|sq\.ft|sq\.mt|acres?))',
        ]
        for pattern in area_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                fields['property_area'] = match.group(1).strip()
                break

        # Authority Name
        authority_patterns = [
            r'(?:sub-registrar|registrar|authority)[:\s]+([A-Z][a-zA-Z\s,]{5,60})',
            r'(?:office of)[:\s]+([A-Z][a-zA-Z\s,]{5,60})',
        ]
        for pattern in authority_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                fields['authority_name'] = match.group(1).strip()
                break

        # Property Address (multi-line)
        address_patterns = [
            r'(?:property address|situated at|located at|property situated)[:\s]+([^\n]{10,150})',
            r'(?:address)[:\s]+([^\n]{10,150})',
        ]
        for pattern in address_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                fields['property_address'] = match.group(1).strip()
                break

        return fields
