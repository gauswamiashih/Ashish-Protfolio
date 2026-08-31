import os
import hashlib
import zipfile
from PIL import Image
import logging

logger = logging.getLogger(__name__)

def get_directory_size_distribution(folder_path: str):
    """Calculates disk space metrics and top-level directories size distribution."""
    if not os.path.exists(folder_path):
        raise FileNotFoundError(f"Path does not exist: {folder_path}")
        
    distribution = []
    total_size = 0
    try:
        for entry in os.scandir(folder_path):
            if entry.is_file():
                size = entry.stat().st_size
                distribution.append({"name": entry.name, "size_bytes": size, "type": "file"})
                total_size += size
            elif entry.is_dir():
                size = get_dir_size(entry.path)
                distribution.append({"name": entry.name, "size_bytes": size, "type": "directory"})
                total_size += size
    except Exception as e:
        logger.error(f"Error reading path directory distribution: {e}")
        
    distribution = sorted(distribution, key=lambda x: x["size_bytes"], reverse=True)
    return {"total_size_bytes": total_size, "distribution": distribution}

def get_dir_size(path: str) -> int:
    total = 0
    try:
        for root, dirs, files in os.walk(path):
            for f in files:
                fp = os.path.join(root, f)
                if os.path.exists(fp):
                    total += os.path.getsize(fp)
    except Exception:
        pass
    return total

def find_duplicate_files(folder_path: str):
    """Finds duplicate files based on MD5 hash values."""
    if not os.path.exists(folder_path):
        raise FileNotFoundError(f"Path does not exist: {folder_path}")
        
    hashes = {}
    duplicates = []
    
    for root, _, files in os.walk(folder_path):
        for filename in files:
            filepath = os.path.join(root, filename)
            try:
                # Calculate file hash
                hasher = hashlib.md5()
                with open(filepath, 'rb') as f:
                    buf = f.read(65536)
                    while len(buf) > 0:
                        hasher.update(buf)
                        buf = f.read(65536)
                file_hash = hasher.hexdigest()
                
                if file_hash in hashes:
                    hashes[file_hash].append(filepath)
                else:
                    hashes[file_hash] = [filepath]
            except Exception:
                pass
                
    for file_hash, file_list in hashes.items():
        if len(file_list) > 1:
            duplicates.append({
                "hash": file_hash,
                "count": len(file_list),
                "original": file_list[0],
                "duplicates": file_list[1:],
                "size_bytes": os.path.getsize(file_list[0])
            })
            
    return duplicates

def manage_archive(action: str, archive_path: str, source_paths: list = None) -> str:
    """Creates a ZIP package or extracts content from it."""
    action = action.lower()
    if action == "zip":
        if not source_paths:
            raise ValueError("No source paths specified for compression.")
        with zipfile.ZipFile(archive_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for path in source_paths:
                if os.path.exists(path):
                    if os.path.isdir(path):
                        for root, _, files in os.walk(path):
                            for file in files:
                                fp = os.path.join(root, file)
                                arcname = os.path.relpath(fp, os.path.dirname(path))
                                zipf.write(fp, arcname)
                    else:
                        zipf.write(path, os.path.basename(path))
        return f"Compressed files into: {archive_path}"
        
    elif action == "unzip":
        if not os.path.exists(archive_path):
            raise FileNotFoundError(f"Archive file not found: {archive_path}")
        dest_dir = os.path.splitext(archive_path)[0]
        os.makedirs(dest_dir, exist_ok=True)
        with zipfile.ZipFile(archive_path, 'r') as zipf:
            zipf.extractall(dest_dir)
        return f"Extracted archive content to: {dest_dir}"
        
    else:
        raise ValueError(f"Unknown archive action: {action}")

def convert_image_format(image_path: str, output_format: str) -> str:
    """Converts a standard image file format (PNG, JPEG, WEBP, BMP)."""
    if not os.path.exists(image_path):
        raise FileNotFoundError(f"Source image not found: {image_path}")
        
    output_format = output_format.upper()
    valid_formats = ["PNG", "JPEG", "WEBP", "BMP"]
    if output_format not in valid_formats:
        raise ValueError(f"Unsupported target format: {output_format}")
        
    base, _ = os.path.splitext(image_path)
    output_ext = ".jpg" if output_format == "JPEG" else f".{output_format.lower()}"
    output_path = f"{base}_converted{output_ext}"
    
    try:
        with Image.open(image_path) as img:
            # Convert to RGB mode if converting to JPEG
            if output_format == "JPEG" and img.mode in ("RGBA", "P"):
                img = img.convert("RGB")
            img.save(output_path, output_format)
        return f"Converted image to {output_format} and saved to: {output_path}"
    except Exception as e:
        raise RuntimeError(f"Image conversion failed: {str(e)}")

# ----------------- PDF UTILITIES V3.0 -----------------

from pypdf import PdfReader, PdfWriter

def merge_pdfs(pdf_paths: list, output_filename: str = "merged.pdf") -> str:
    if not pdf_paths:
        raise ValueError("No input PDF paths provided.")
        
    desktop = os.path.join(os.path.expanduser("~"), "Desktop")
    output_path = os.path.join(desktop, output_filename)
    
    writer = PdfWriter()
    try:
        for path in pdf_paths:
            if os.path.exists(path):
                reader = PdfReader(path)
                for page in reader.pages:
                    writer.add_page(page)
            else:
                raise FileNotFoundError(f"PDF path not found: {path}")
        with open(output_path, "wb") as f:
            writer.write(f)
        return f"Merged PDFs into Desktop archive: {output_path}"
    except Exception as e:
        raise RuntimeError(f"PDF merging failed: {e}")

def split_pdf(pdf_path: str, pages_list: list) -> str:
    if not os.path.exists(pdf_path):
        raise FileNotFoundError(f"PDF file not found: {pdf_path}")
        
    desktop = os.path.join(os.path.expanduser("~"), "Desktop")
    base = os.path.splitext(os.path.basename(pdf_path))[0]
    
    try:
        reader = PdfReader(pdf_path)
        total_pages = len(reader.pages)
        saved = []
        
        for idx, page_range in enumerate(pages_list):
            writer = PdfWriter()
            start = page_range[0]
            end = min(page_range[1], total_pages - 1)
            
            for page_idx in range(start, end + 1):
                writer.add_page(reader.pages[page_idx])
                
            out_file = os.path.join(desktop, f"{base}_split_{idx+1}.pdf")
            with open(out_file, "wb") as f:
                writer.write(f)
            saved.append(os.path.basename(out_file))
            
        return f"Successfully split PDF. Created: {', '.join(saved)} on Desktop"
    except Exception as e:
        raise RuntimeError(f"PDF split failed: {e}")
