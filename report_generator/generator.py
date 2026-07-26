import io
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors


def build_report(
    analytics_summary: dict,
    prediction: dict,
    pattern_insight: str,
    patrol_recommendation: dict,
) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=2 * cm, bottomMargin=2 * cm)
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph("CrimePilot AI — Crime Summary Report", styles["Title"]))
    story.append(Paragraph(datetime.now().strftime("%d %b %Y, %H:%M"), styles["Normal"]))
    story.append(Spacer(1, 0.5 * cm))

    story.append(Paragraph("Crime Summary", styles["Heading2"]))
    story.append(Paragraph(f"Total recorded incidents: {analytics_summary['total_crimes']}", styles["Normal"]))
    story.append(Spacer(1, 0.3 * cm))

    story.append(Paragraph("Top Hotspots", styles["Heading2"]))
    top_areas = list(analytics_summary["by_area"].items())[:5]
    table_data = [["Area", "Incidents"]] + [[a, str(c)] for a, c in top_areas]
    t = Table(table_data, colWidths=[8 * cm, 4 * cm])
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1f2937")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("FONTSIZE", (0, 0), (-1, -1), 10),
            ]
        )
    )
    story.append(t)
    story.append(Spacer(1, 0.4 * cm))

    story.append(Paragraph("Predictions", styles["Heading2"]))
    story.append(
        Paragraph(
            f"{prediction['area']}: predicted {prediction['predicted_crime_count']} incidents "
            f"over the next {prediction['horizon_days']} days (risk level: {prediction['risk_level']}).",
            styles["Normal"],
        )
    )
    story.append(Spacer(1, 0.4 * cm))

    story.append(Paragraph("Discovered Pattern", styles["Heading2"]))
    story.append(Paragraph(pattern_insight, styles["Normal"]))
    story.append(Spacer(1, 0.4 * cm))

    story.append(Paragraph("Patrol Recommendation", styles["Heading2"]))
    story.append(
        Paragraph(
            f"Deploy {patrol_recommendation['officers_recommended']} officer(s) to "
            f"{patrol_recommendation['area']} during {patrol_recommendation['time_window']} "
            f"(priority: {patrol_recommendation['priority']}). {patrol_recommendation['reason']}",
            styles["Normal"],
        )
    )

    doc.build(story)
    buffer.seek(0)
    return buffer.read()
