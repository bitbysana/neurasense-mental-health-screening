import logging
from io import BytesIO
from xhtml2pdf import pisa
from django.contrib.staticfiles import finders
from django.template.loader import render_to_string

from .models import AssessmentReport, PsychiatristProfile

logger = logging.getLogger(__name__)


def get_assigned_doctor():
    return (
        PsychiatristProfile.objects.filter(is_verified=True, is_active=True).order_by("id").first()
    )


def generate_assessment_pdf(report: AssessmentReport):
    logo = finders.find("images/logo.png")
    html = render_to_string("doctor/pdf.html", {"report": report, "logo": logo})
    result = BytesIO()
    pdf = pisa.pisaDocument(BytesIO(html.encode("UTF-8")), result, encoding="UTF-8")

    if pdf.err:
        logger.error("PDF report %s could not be generated", report.pk)
        return

    if report.report_pdf:
        report.report_pdf.delete(save=False)
    report.report_pdf.save(f"report_{report.assessment.id}.pdf", result)
