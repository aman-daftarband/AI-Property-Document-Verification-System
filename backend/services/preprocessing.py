import cv2
import numpy as np
import logging

logger = logging.getLogger(__name__)

def preprocess_numpy_image(img_gray: np.ndarray) -> np.ndarray:
    """
    Applies binarization, denoising, contrast enhancement and deskewing to a grayscale numpy array.
    """
    try:
        # 1. Noise reduction
        denoised = cv2.fastNlMeansDenoising(img_gray, h=10, templateWindowSize=7, searchWindowSize=21)

        # 2. Contrast enhancement (CLAHE)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        contrast = clahe.apply(denoised)

        # 3. Otsu's binarization
        _, thresh = cv2.threshold(contrast, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

        # 4. Deskewing
        deskewed = deskew(thresh)

        return deskewed
    except Exception as e:
        logger.error(f"Numpy image preprocessing failed: {str(e)}")
        return img_gray

def preprocess_image(image_path: str) -> np.ndarray:
    """
    Applies image processing techniques to make text more legible for OCR.
    """
    try:
        # Load in grayscale
        img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
        if img is None:
            raise ValueError(f"Could not load image at path: {image_path}")
        return preprocess_numpy_image(img)
    except Exception as e:
        logger.error(f"Image preprocessing failed for {image_path}: {str(e)}")
        # Fallback to returning original grayscale image if possible
        try:
            return cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
        except Exception:
            return None

def deskew(image: np.ndarray) -> np.ndarray:
    """
    Detects rotation skew in the binarized image and rotates it back.
    Only corrects angles between -45 and 45 degrees to prevent accidental upside-down rotations.
    """
    try:
        # Invert the image (text is white, background is black for contours/coords)
        inverted = cv2.bitwise_not(image)
        coords = np.column_stack(np.where(inverted > 0))
        if len(coords) == 0:
            return image

        # minAreaRect returns (center (x,y), size (w,h), angle of rotation)
        rect = cv2.minAreaRect(coords)
        angle = rect[-1]

        # OpenCV minAreaRect angle can be tricky depending on version:
        # Historically it returns values in [-90, 0) or [-90, 90]
        # Adjust angle to get correct skew
        if angle < -45:
            angle = 90 + angle
        elif angle > 45:
            angle = angle - 90

        # Don't rotate if skew angle is very small (less than 0.5 deg) or abnormally large
        if abs(angle) < 0.5 or abs(angle) > 45:
            return image

        (h, w) = image.shape[:2]
        center = (w // 2, h // 2)
        M = cv2.getRotationMatrix2D(center, angle, 1.0)
        rotated = cv2.warpAffine(image, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        return rotated
    except Exception as e:
        logger.warning(f"Deskewing failed: {str(e)}")
        return image
