#!/usr/bin/env python3
"""
gitleaks_report.py
Formateur de rapport Gitleaks pour logs CI — sortie table ASCII.
Modes : report (affichage) | gate (compte bloquant pour exit code)

Usage:
  REPORT_MODE=report python3 gitleaks_report.py
  REPORT_MODE=gate   python3 gitleaks_report.py  → imprime le count (pour $())
"""

import json
import os
import sys
from datetime import datetime, timezone

# ── Fix Windows console encoding (cp1252 → utf-8) ───────────────────────────
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.stderr.reconfigure(encoding="utf-8", errors="replace")

# ── Log file configuration ──────────────────────────────────────────────────
LOG_DIR  = r"D:\log"
LOG_FILE = os.path.join(LOG_DIR, "log_gitleaks.txt")

# ── Configuration ────────────────────────────────────────────────────────────
_raw = os.environ.get("GITLEAKS_REPORT_FILE", "report_gitleaks.json")
REPORT_FILE = f"./{os.path.basename(_raw)}"
REPORT_MODE   = os.environ.get("REPORT_MODE", "report")
PROJECT_NAME  = os.environ.get("CI_PROJECT_NAME", "N/A")
COMMIT_BRANCH = os.environ.get("CI_COMMIT_BRANCH", "")
COMMIT_TAG    = os.environ.get("CI_COMMIT_TAG", "")
COMMIT_SHA    = os.environ.get("CI_COMMIT_SHORT_SHA", "N/A")

# Secrets toujours bloquants (aucun seuil — présence = bloquant)
BLOCKING_RULES = {
    "gitlab-pat",
    "github-pat",
    "aws-access-token",
    "aws-secret-access-key",
    "generic-api-key",
    "private-key",
    "gcp-service-account",
    "azure-storage-key",
    "jwt",
    "stripe-secret-key",
    "sendgrid-api-key",
    "slack-webhook",
}


# ── Tee : écrit sur stdout ET dans le fichier log ───────────────────────────
class Tee:
    def __init__(self, stream, file_handle):
        self._stream = stream
        self._file = file_handle

    def write(self, data):
        self._stream.write(data)
        self._file.write(data)
        return len(data)

    def flush(self):
        self._stream.flush()
        self._file.flush()

    def isatty(self):
        return getattr(self._stream, "isatty", lambda: False)()

    def __getattr__(self, name):
        return getattr(self._stream, name)


def open_log():
    os.makedirs(LOG_DIR, exist_ok=True)
    f = open(LOG_FILE, "a", encoding="utf-8")
    f.write("\n" + "=" * 78 + "\n")
    f.write(f"Run: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')}\n")
    f.write("=" * 78 + "\n")
    return f


# ── Helpers ──────────────────────────────────────────────────────────────────
def load_report(path: str) -> list:
    if not os.path.exists(path):
        print(f"[ERREUR] Rapport introuvable : {path}", file=sys.stderr)
        sys.exit(2)
    with open(path, encoding="utf-8") as f:
        try:
            data = json.load(f)
        except json.JSONDecodeError as e:
            print(f"[ERREUR] JSON invalide : {e}", file=sys.stderr)
            sys.exit(2)
    return data if isinstance(data, list) else []


def mask_secret(secret: str) -> str:
    """Masque partiel : conserve les 4 premiers et 4 derniers caractères."""
    if len(secret) <= 12:
        return "*" * len(secret)
    return secret[:4] + "*" * (len(secret) - 8) + secret[-4:]


def severity_label(rule_id: str) -> tuple[str, str]:
    """Retourne (label, icône) selon la règle."""
    rule = rule_id.lower()
    if rule in BLOCKING_RULES:
        return "CRITICAL", "⛔"
    return "WARNING", "⚠ "


def col(text: str, width: int, align: str = "<") -> str:
    text = str(text)
    if len(text) > width:
        text = text[: width - 1] + "…"
    return f"{text:{align}{width}}"


# ── Affichage rapport ────────────────────────────────────────────────────────
def print_report(findings: list) -> int:
    """Affiche la table ASCII. Retourne le nombre de findings bloquants."""

    ref = COMMIT_TAG if COMMIT_TAG else COMMIT_BRANCH
    now = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    blocking = [f for f in findings if f.get("RuleID", "").lower() in BLOCKING_RULES]
    warnings  = [f for f in findings if f.get("RuleID", "").lower() not in BLOCKING_RULES]

    # ── En-tête ──────────────────────────────────────────────────────────────
    print()
    print("╔══════════════════════════════════════════════════════════════════════════╗")
    print("║              S1 — GITLEAKS SECRET DETECTION REPORT                     ║")
    print("╠══════════════════════════════════════════════════════════════════════════╣")
    print(f"║  Projet   : {col(PROJECT_NAME, 60)}║")
    print(f"║  Ref      : {col(ref, 60)}║")
    print(f"║  Commit   : {col(COMMIT_SHA, 60)}║")
    print(f"║  Généré   : {col(now, 60)}║")
    print(f"║  Rapport  : {col(REPORT_FILE, 60)}║")
    print("╠══════════════════════════════════════════════════════════════════════════╣")
    print(f"║  Total findings   : {col(len(findings), 52)}║")
    print(f"║  ⛔ Bloquants     : {col(len(blocking), 52)}║")
    print(f"║  ⚠  Avertissements: {col(len(warnings), 52)}║")
    print("╚══════════════════════════════════════════════════════════════════════════╝")

    if not findings:
        print()
        print("  ✔ Aucun secret détecté dans le workspace.")
        print()
        return 0

    # ── Table des findings ───────────────────────────────────────────────────
    C = [12, 22, 28, 5, 28, 7]
    H = ["Sévérité", "RuleID", "Fichier", "Ligne", "Secret (masqué)", "Entropy"]

    sep   = "+" + "+".join("-" * (w + 2) for w in C) + "+"
    hline = "+" + "+".join("=" * (w + 2) for w in C) + "+"

    print()
    print(sep)
    header_cells = " | ".join(col(h, C[i]) for i, h in enumerate(H))
    print(f"| {header_cells} |")
    print(hline)

    for f in sorted(findings, key=lambda x: (x.get("RuleID", ""), x.get("File", ""))):
        rule_id  = f.get("RuleID", "N/A")
        sev, ico = severity_label(rule_id)
        label    = f"{ico}{sev}"
        filepath = f.get("File", "N/A").replace("/mnt/", "")
        line     = str(f.get("StartLine", "?"))
        secret   = mask_secret(f.get("Secret", ""))
        entropy  = f"{f.get('Entropy', 0):.4f}"

        row = " | ".join([
            col(label,   C[0]),
            col(rule_id, C[1]),
            col(filepath,C[2]),
            col(line,    C[3], ">"),
            col(secret,  C[4]),
            col(entropy, C[5], ">"),
        ])
        print(f"| {row} |")

    print(sep)

    # ── Détail des findings bloquants ────────────────────────────────────────
    if blocking:
        print()
        print("  ┌─ DÉTAIL DES FINDINGS BLOQUANTS " + "─" * 42 + "┐")
        for i, f in enumerate(blocking, 1):
            rule_id  = f.get("RuleID", "N/A")
            filepath = f.get("File", "N/A").replace("/mnt/", "")
            line     = f.get("StartLine", "?")
            match    = f.get("Match", "")[:70]
            desc     = f.get("Description", "")[:72]
            fp       = f.get("Fingerprint", "N/A")
            print(f"  │")
            print(f"  │  [{i}] ⛔ {rule_id}")
            print(f"  │      Fichier      : {filepath}:{line}")
            print(f"  │      Match        : {match}")
            print(f"  │      Description  : {desc}")
            print(f"  │      Fingerprint  : {fp}")
        print("  │")
        print("  └" + "─" * 74 + "┘")

    # ── Recommandations ──────────────────────────────────────────────────────
    print()
    print("  ┌─ ACTIONS REQUISES " + "─" * 55 + "┐")
    if blocking:
        print("  │  1. Rotation immédiate de tous les credentials exposés")
        print("  │  2. git filter-repo ou BFG Repo Cleaner sur l'historique")
        print("  │  3. Audit des accès sur les services concernés")
        print("  │  4. Utiliser des variables CI/CD ou un vault (ex. HashiCorp Vault)")
        print("  │  5. Ajouter un pre-commit hook Gitleaks en local")
    else:
        print("  │  ✔ Aucune action requise.")
        print("  │  → Maintenir les pre-commit hooks Gitleaks sur les postes dev")
    print("  └" + "─" * 74 + "┘")
    print()

    return len(blocking)


# ── Gate (mode silencieux — imprime uniquement le count) ─────────────────────
def gate_mode(findings: list) -> None:
    blocking = sum(
        1 for f in findings
        if f.get("RuleID", "").lower() in BLOCKING_RULES
    )
    print(blocking)


# ── Main ─────────────────────────────────────────────────────────────────────
def main() -> None:
    findings = load_report(REPORT_FILE)

    if REPORT_MODE == "gate":
        gate_mode(findings)
        return

    log_handle = open_log()
    original_stdout = sys.stdout
    sys.stdout = Tee(original_stdout, log_handle)
    try:
        print_report(findings)
    finally:
        sys.stdout = original_stdout
        log_handle.close()
    sys.exit(0)


if __name__ == "__main__":
    main()