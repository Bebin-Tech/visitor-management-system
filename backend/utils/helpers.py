import qrcode
import os
from flask import current_app
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
import uuid
import base64

def save_base64_image(base64_string, folder='photos'):
    """
    Saves a base64 encoded image string to a file.
    Expects format: data:image/jpeg;base64,...
    """
    try:
        if not base64_string:
            return None

        header, encoded = base64_string.split(",", 1)
        ext = header.split(";")[0].split("/")[1]  # Get file extension (jpeg, png, etc.)

        filename = f"{uuid.uuid4().hex}.{ext}"
        filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], folder, filename)

        os.makedirs(os.path.dirname(filepath), exist_ok=True)

        with open(filepath, "wb") as f:
            f.write(base64.b64decode(encoded))

        return filename
    except Exception as e:
        print(f"Error saving base64 image: {e}")
        return None

def generate_qr(data):
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill='black', back_color='white')

    filename = f"qr_{uuid.uuid4().hex}.png"
    filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], 'qrcodes', filename)

    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    img.save(filepath)
    return filename

def generate_visitor_pdf(visitor_data, log_data):
    filename = f"pass_{uuid.uuid4().hex}.pdf"
    filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], 'reports', filename)
    os.makedirs(os.path.dirname(filepath), exist_ok=True)

    c = canvas.Canvas(filepath, pagesize=letter)
    c.drawString(100, 750, "VISITOR PASS")
    c.drawString(100, 730, f"Name: {visitor_data.name}")
    c.drawString(100, 710, f"Phone: {visitor_data.phone}")
    c.drawString(100, 690, f"Host: {log_data.host_name}")
    c.drawString(100, 670, f"Purpose: {log_data.purpose}")
    c.drawString(100, 650, f"Check-in: {log_data.check_in}")
    c.save()
    return filename
