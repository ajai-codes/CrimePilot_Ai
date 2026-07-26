from collections import defaultdict
from sqlalchemy.orm import Session
from sqlalchemy import func
from models.crime import Crime


def get_summary(db: Session) -> dict:
    total = db.query(func.count(Crime.id)).scalar()

    by_month = defaultdict(int)
    for c in db.query(Crime.date).all():
        key = c.date.strftime("%Y-%m")
        by_month[key] += 1

    by_type = defaultdict(int)
    for row in db.query(Crime.crime_type, func.count(Crime.id)).group_by(Crime.crime_type).all():
        by_type[row[0]] = row[1]

    by_area = defaultdict(int)
    for row in db.query(Crime.area, func.count(Crime.id)).group_by(Crime.area).all():
        by_area[row[0]] = row[1]

    return {
        "total_crimes": total,
        "by_month": dict(sorted(by_month.items())),
        "by_type": dict(by_type),
        "by_area": dict(sorted(by_area.items(), key=lambda x: -x[1])),
    }


def get_heatmap_points(db: Session) -> list:
    rows = db.query(Crime.latitude, Crime.longitude, Crime.crime_type, Crime.area).all()
    return [
        {"lat": r.latitude, "lng": r.longitude, "crime_type": r.crime_type, "area": r.area}
        for r in rows
    ]
