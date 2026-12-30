import re

# skill: (words to look for, what to do to learn it)
SKILLS = {
    "Python": (["python"], "Build a command-line expense tracker"),
    "Java": (["java"], "Build a small library management API"),
    "JavaScript": (["javascript"], "Build an interactive to-do app"),
    "React": (["react", "react.js", "reactjs"], "Build a weather dashboard"),
    "SQL": (["sql", "mysql", "postgresql"], "Design and query a student database"),
    "AWS": (["aws", "amazon web services"], "Host a static site on S3, then add a Lambda API"),
    "Azure": (["azure"], "Deploy a web app on Azure"),
    "Linux": (["linux"], "Set up a Linux VM and write backup scripts"),
    "Git": (["git", "github"], "Publish a project using branches and pull requests"),
    "Docker": (["docker"], "Containerise a Python API"),
    "Kubernetes": (["kubernetes", "k8s"], "Run your container on a local minikube cluster"),
    "Terraform": (["terraform"], "Create an S3 bucket with Terraform"),
    "CI/CD": (["ci/cd", "jenkins", "github actions"], "Add a GitHub Actions test pipeline"),
    "Machine Learning": (["machine learning", "scikit-learn"], "Train a house price model"),
    "Data Analysis": (["pandas", "data analysis", "power bi"], "Analyse a public dataset"),
    "REST APIs": (["rest api", "rest apis", "fastapi"], "Build a CRUD API with FastAPI"),
    "Communication": (["communication"], "Write and present a project walkthrough"),
}
CERTS = ["cloud practitioner", "solutions architect", "developer associate", "az-900"]
DEGREES = {2: ["m.tech", "master", "mca", "mba"], 1: ["b.tech", "b.e.", "bachelor", "bca", "b.sc"]}


def has(text, word):
    return len(re.findall(rf"(?<![a-z0-9+#]){re.escape(word)}(?![a-z0-9+#])", text))


def count(text, skill):
    return sum(has(text, word) for word in SKILLS[skill][0])


def years(text):
    return max([float(n) for n in re.findall(r"(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)", text)], default=0)


def degree(text):
    return max([level for level, words in DEGREES.items() if any(w in text for w in words)], default=0)


def split_job(job):
    """Lines under a 'preferred' style heading count as preferred."""
    required, preferred, in_preferred = [], [], False
    for line in job.splitlines():
        flag = re.search(r"preferred|nice to have|good to have|bonus", line)
        if flag:
            in_preferred = True
        elif re.search(r"required|requirements|must|responsibilities", line):
            in_preferred = False
        (preferred if in_preferred else required).append(line)
    return "\n".join(required), "\n".join(preferred)


def analyse(resume, job):
    resume, job = resume.lower(), job.lower()
    required_text, preferred_text = split_job(job)
    required = [s for s in SKILLS if count(required_text, s)]
    preferred = [s for s in SKILLS if count(preferred_text, s) and s not in required]
    categories = []

    def add(name, weight, items):
        if items:
            earned = sum(v for _, v in items) / len(items)
            categories.append({"name": name, "weight": weight, "earned": earned, "items": items})

    add("Required skills", 50, [[s, 1 if count(resume, s) else 0] for s in required])
    add("Preferred skills", 10, [[s, 1 if count(resume, s) else 0] for s in preferred])
    need = years(job)
    if need:
        have = years(resume)
        credit = 1 if have >= need else 0.5 if have else 0
        add("Experience", 20, [[f"{have:g} of {need:g} years found", credit]])
    if degree(job):
        add("Education", 10, [["Required degree", 1 if degree(resume) >= degree(job) else 0]])
    add("Certifications", 10, [[c.title(), 1 if c in resume else 0] for c in CERTS if c in job])

    if not required and not preferred:
        return None
    total = sum(c["weight"] for c in categories)
    for c in categories:
        c["weight"] = round(c["weight"] * 100 / total, 1)
        c["points"] = round(c["weight"] * c.pop("earned"), 1)

    missing = [
        {"skill": s, "level": "Critical" if count(required_text, s) > 1 else "Important"}
        for s in required if not count(resume, s)
    ] + [{"skill": s, "level": "Preferred"} for s in preferred if not count(resume, s)]
    step = 30 // max(len(missing), 1)
    for i, m in enumerate(missing):
        m["project"] = SKILLS[m["skill"]][1]
        m["days"] = f"Days {i * step + 1} to {(i + 1) * step}"

    return {
        "score": round(sum(c["points"] for c in categories)),
        "categories": categories,
        "strengths": [s for s in SKILLS if count(resume, s)],
        "missing": missing,
    }
