import re

from .matching import count, has

VERBS = ["built", "developed", "designed", "created", "implemented", "automated", "deployed", "improved", "led", "reduced", "managed", "analysed", "analyzed"]
ROLES = {
    "Cloud Engineer": ["AWS", "Linux", "Docker", "Terraform", "Python"],
    "DevOps Engineer": ["Docker", "Kubernetes", "CI/CD", "Linux", "Git"],
    "Python Developer": ["Python", "SQL", "REST APIs", "Git"],
    "Frontend Developer": ["JavaScript", "React", "Git"],
    "Java Developer": ["Java", "SQL", "REST APIs", "Git"],
    "Data Analyst": ["SQL", "Data Analysis", "Python"],
    "Machine Learning Engineer": ["Python", "Machine Learning", "SQL"],
}


def ats_check(text, pages, result):
    low = text.lower()
    checks = []

    def add(name, maximum, fraction, tip):
        checks.append({"name": name, "max": maximum, "points": round(maximum * fraction), "tip": tip if fraction < 1 else ""})

    add("Email address", 10, bool(re.search(r"[\w.+-]+@[\w-]+\.\w+", text)), "Add a professional email at the top.")
    add("Phone number", 5, bool(re.search(r"\d[\d\s-]{8,}\d", text)), "Add your phone number.")
    add("LinkedIn or GitHub", 5, "linkedin" in low or "github" in low, "Write your LinkedIn or GitHub address as text.")
    absent = [s for s in ["education", "skills", "experience", "project"] if s not in low]
    add("Standard sections", 20, (4 - len(absent)) / 4, "Add clear headings for: " + ", ".join(absent))
    wanted = [(n, v) for c in result["categories"] if "skills" in c["name"] for n, v in c["items"]]
    lacking = [n for n, v in wanted if not v]
    add("Job keywords", 30, (len(wanted) - len(lacking)) / max(len(wanted), 1),
        f"Missing: {', '.join(lacking)}. Add only those you have really used.")
    verbs = sum(has(low, v) > 0 for v in VERBS)
    add("Action verbs", 10, min(verbs / 4, 1), "Start bullet points with verbs such as Built, Deployed or Automated.")
    numbers = len(re.findall(r"\d+\s*%|\d+\+?\s*(?:users|projects|records|hours|requests|students)", low))
    add("Measurable results", 10, min(numbers / 2, 1), "Add true numbers, e.g. 'reduced report time by 30%'.")
    add("Length", 10, 1 if 200 <= len(text.split()) <= 900 and pages <= 2 else 0.5, "Aim for 1 to 2 pages and 200 to 900 words.")

    weak = [line.strip()[:160] for line in text.splitlines() if re.search(r"responsible for|worked on|helped|involved in", line.lower())]
    return {"score": sum(c["points"] for c in checks), "checks": checks, "weak": weak[:3]}


def roles(resume):
    low = resume.lower()
    ranked = []
    for role, skills in ROLES.items():
        found = [s for s in skills if count(low, s)]
        if found:
            ranked.append({"role": role, "fit": round(100 * len(found) / len(skills)), "skills": found})
    return sorted(ranked, key=lambda r: -r["fit"])[:3]
