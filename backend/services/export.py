


import io
import markdown2
from bs4 import BeautifulSoup
from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer,
    Preformatted, HRFlowable
)


# ── 1. EXPORT TO MARKDOWN ─────────────────────────────────
def export_markdown(content: str, title: str) -> bytes:
    """
    Returns raw markdown file as bytes
    """
    full_md = f"# {title}\n\n{content}"
    return full_md.encode("utf-8")


# ── 2. EXPORT TO DOCX ─────────────────────────────────────
def export_docx(content: str, title: str) -> bytes:
    """
    Converts markdown content to a styled Word document
    """
    doc = Document()

    # ── Page margins
    for section in doc.sections:
        section.top_margin    = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin   = Inches(1.2)
        section.right_margin  = Inches(1.2)

    # ── Title
    title_para = doc.add_paragraph()
    title_para.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = title_para.add_run(title)
    run.bold      = True
    run.font.size = Pt(28)
    run.font.color.rgb = RGBColor(0x0F, 0x0F, 0x0F)
    doc.add_paragraph()

    # ── Convert markdown to HTML then parse
    html = markdown2.markdown(
        content,
        extras=["fenced-code-blocks", "tables", "strike", "break-on-newline"]
    )
    soup = BeautifulSoup(html, "html.parser")

    for element in soup.children:
        tag = getattr(element, "name", None)

        if tag in ["h1", "h2", "h3", "h4"]:
            level_map = {"h1": 1, "h2": 2, "h3": 3, "h4": 4}
            p = doc.add_heading(element.get_text(), level=level_map[tag])
            p.runs[0].font.color.rgb = RGBColor(0x0F, 0x0F, 0x0F)

        elif tag == "p":
            para = doc.add_paragraph()
            para.paragraph_format.space_after = Pt(12)
            para.paragraph_format.line_spacing = 1.2
            for child in element.children:
                child_tag = getattr(child, "name", None)
                text      = child.get_text() if child_tag else str(child)
                run       = para.add_run(text)
                run.font.size = Pt(11)
                if child_tag == "strong": run.bold   = True
                if child_tag == "em":     run.italic = True
                if child_tag == "code":
                    run.font.name = "Courier New"
                    run.font.size = Pt(10)

        elif tag == "ul":
            for li in element.find_all("li"):
                doc.add_paragraph(li.get_text(), style="List Bullet")

        elif tag == "ol":
            for li in element.find_all("li"):
                doc.add_paragraph(li.get_text(), style="List Number")

        elif tag == "pre":
            code = element.get_text()
            p = doc.add_paragraph()
            run = p.add_run(code)
            run.font.name = "Courier New"
            run.font.size = Pt(9)
            p.paragraph_format.left_indent = Inches(0.3)

        elif tag == "hr":
            doc.add_paragraph("─" * 60)

        elif tag == "table":
            rows = element.find_all("tr")
            if rows:
                cols = len(rows[0].find_all(["th", "td"]))
                table = doc.add_table(rows=0, cols=cols)
                table.style = "Table Grid"
                for row in rows:
                    cells = row.find_all(["th", "td"])
                    row_cells = table.add_row().cells
                    for i, cell in enumerate(cells):
                        row_cells[i].text = cell.get_text()

    # ── Save to bytes
    buffer = io.BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer.read()


# ── 3. EXPORT TO PDF ──────────────────────────────────────
def export_pdf(content: str, title: str) -> bytes:
    """
    Converts markdown content to a styled PDF
    """
    buffer = io.BytesIO()
    doc    = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=60, leftMargin=60,
        topMargin=60,   bottomMargin=60
    )

    # ── Styles
    styles  = getSampleStyleSheet()
    story   = []

    title_style = ParagraphStyle(
        "NoteTitle",
        parent=styles["Normal"],
        fontSize=28,
        fontName="Helvetica-Bold",
        textColor=colors.HexColor("#0f0f0f"),
        spaceAfter=20
    )

    h2_style = ParagraphStyle(
        "NoteH2",
        parent=styles["Normal"],
        fontSize=18,
        fontName="Helvetica-Bold",
        textColor=colors.HexColor("#1a1a1a"),
        spaceBefore=16,
        spaceAfter=8
    )

    h3_style = ParagraphStyle(
        "NoteH3",
        parent=styles["Normal"],
        fontSize=14,
        fontName="Helvetica-Bold",
        textColor=colors.HexColor("#1a1a1a"),
        spaceBefore=12,
        spaceAfter=6
    )

    body_style = ParagraphStyle(
        "NoteBody",
        parent=styles["Normal"],
        fontSize=11,
        leading=20,
        textColor=colors.HexColor("#1a1a1a"),
        spaceAfter=14
    )

    code_style = ParagraphStyle(
        "NoteCode",
        parent=styles["Normal"],
        fontSize=9,
        fontName="Courier",
        backColor=colors.HexColor("#f5f5f5"),
        textColor=colors.HexColor("#d63384"),
        leftIndent=12,
        spaceAfter=8
    )

    # ── Add title
    story.append(Paragraph(title, title_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#e5e5e5")))
    story.append(Spacer(1, 12))

    # ── Parse markdown line by line
    html   = markdown2.markdown(
        content,
        extras=["fenced-code-blocks", "tables", "break-on-newline"]
    )
    soup   = BeautifulSoup(html, "html.parser")

    for element in soup.children:
        tag = getattr(element, "name", None)

        if tag == "h1":
            story.append(Paragraph(element.get_text(), title_style))

        elif tag == "h2":
            story.append(Paragraph(element.get_text(), h2_style))

        elif tag == "h3":
            story.append(Paragraph(element.get_text(), h3_style))

        elif tag == "p":
            # handle inline bold/italic
            text = str(element)
            text = text.replace("<strong>", "<b>").replace("</strong>", "</b>")
            text = text.replace("<em>", "<i>").replace("</em>", "</i>")
            text = text.replace("<p>", "").replace("</p>", "")
            story.append(Paragraph(text, body_style))

        elif tag in ["ul", "ol"]:
            for li in element.find_all("li"):
                bullet = "• " if tag == "ul" else "→ "
                story.append(Paragraph(f"{bullet}{li.get_text()}", body_style))

        elif tag == "pre":
            code_text = element.get_text()
            story.append(Preformatted(code_text, code_style))
            story.append(Spacer(1, 6))

        elif tag == "hr":
            story.append(HRFlowable(
                width="100%", thickness=1,
                color=colors.HexColor("#e5e5e5")
            ))
            story.append(Spacer(1, 8))

    doc.build(story)
    buffer.seek(0)
    return buffer.read()