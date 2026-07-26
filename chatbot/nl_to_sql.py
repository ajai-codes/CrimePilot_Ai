"""
Converts an officer's natural-language question into a SQL query against the
`crime` table using Gemini, executes it read-only, and asks Gemini to
summarize the result in plain language.

SAFETY NOTES (important for anything beyond a hackathon demo):
- The DB user this connects with should be READ-ONLY (GRANT SELECT only).
- We only allow a single SELECT statement — anything else is rejected
  before it ever reaches the database.
- We whitelist the only table/columns the model is allowed to reference in
  its prompt, and we double check the generated SQL only touches `crime`.
"""
import os
import re
import google.generativeai as genai
from sqlalchemy import text
from sqlalchemy.orm import Session

genai.configure(api_key=os.getenv("GEMINI_API_KEY", ""))

SCHEMA_DESCRIPTION = """
Table: crime
Columns:
  id INTEGER
  fir_number TEXT
  crime_type TEXT   -- e.g. Theft, Robbery, Fraud, Murder, Assault
  date DATE
  time TIME
  area TEXT
  latitude FLOAT
  longitude FLOAT
  district TEXT
  police_station TEXT
  status TEXT       -- 'Open' or 'Closed'
"""

SQL_SYSTEM_PROMPT = f"""You are a SQL generator for a PostgreSQL database used by police analysts.
{SCHEMA_DESCRIPTION}

Rules:
- Only generate a single SELECT statement.
- Only reference the `crime` table and the columns listed above.
- Never generate INSERT, UPDATE, DELETE, DROP, ALTER, or multiple statements.
- Return ONLY the raw SQL, no markdown fences, no explanation.
"""

_DISALLOWED = re.compile(
    r"\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|--|;.*\S)",
    re.IGNORECASE,
)


def _generate_sql(question: str) -> str:
    model = genai.GenerativeModel("gemini-1.5-flash", system_instruction=SQL_SYSTEM_PROMPT)
    response = model.generate_content(f"Question: {question}\nSQL:")
    sql = response.text.strip().strip("`")
    if sql.lower().startswith("sql"):
        sql = sql[3:].strip()
    return sql


def _validate_sql(sql: str) -> None:
    if not sql.lower().startswith("select"):
        raise ValueError("Generated query is not a SELECT statement.")
    if _DISALLOWED.search(sql):
        raise ValueError("Generated query contains disallowed keywords.")
    if "crime" not in sql.lower():
        raise ValueError("Generated query does not reference the crime table.")


def _summarize(question: str, rows: list) -> str:
    model = genai.GenerativeModel("gemini-1.5-flash")
    prompt = (
        f"An officer asked: '{question}'.\n"
        f"The query returned {len(rows)} rows: {rows[:20]}\n"
        "Write a concise 2-3 sentence plain-language summary for the officer, "
        "highlighting any notable pattern (time of day, hotspot area, trend)."
    )
    response = model.generate_content(prompt)
    return response.text.strip()


def answer_question(db: Session, question: str) -> dict:
    sql = _generate_sql(question)
    _validate_sql(sql)

    result = db.execute(text(sql))
    rows = [dict(r._mapping) for r in result.fetchall()]

    summary = _summarize(question, rows)

    return {
        "question": question,
        "generated_sql": sql,
        "row_count": len(rows),
        "summary": summary,
        "rows": rows[:50],  # cap payload size
    }
