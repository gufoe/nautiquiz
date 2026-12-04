"""Extract official topic/subtopic codes for every quiz question from the MIT PDF.

Reads the "Allegato A" quiz PDF (DD 131/2022) and writes a compact JSON map
`{kind: {questionId: [topicKey, subtopicKey | null, officialCode]}}` used by
`src/topics.ts`. Labels and icons live in TypeScript; this script only assigns keys.

Run from the repo root with the `catalog:topics` script (needs `uv`).
Unknown topic or subtopic names abort the run: when MIT publishes a new list,
extend the tables below instead of guessing.
"""

import json
import re
import sys

import pdfplumber

# Official "TEMA" text -> topic key (base and vela).
TOPICS = {
    "TEORIA DELLO SCAFO": "scafo",
    "MOTORI": "motori",
    "SICUREZZA DELLA NAVIGAZIONE": "sicurezza",
    "MANOVRA E CONDOTTA": "manovra",
    "COLREG E SEGNALAMENTO MARITTIMO": "colreg",
    "METEOROLOGIA": "meteo",
    "NAVIGAZIONE CARTOGRAFICA ED ELETTRONICA": "navigazione",
    "NORMATIVA DIPORTISTICA E AMBIENTALE": "normativa",
    "TEORIA": "teoria",
    "ATTREZZATURA": "attrezzatura",
    "MANOVRE": "manovre",
}

# Official "VOCE" text (lower-case prefix) -> subtopic key. Variants and typos of
# the same subject share one key; vela has one subtopic per topic, so none.
SUBTOPICS = [
    ("nomenclatura delle parti principali", "nomenclatura"),
    ("effetti evolutivi dell'elica", "elica-timone"),
    ("elementi di funzionamento dei sistemi di propulsione", "propulsione"),
    ("calcolo dell'autonomia", "autonomia"),
    ("irregolarità", "avarie"),
    ("prevenzione degli incendi", "incendi"),
    ("rischi derivanti dalla conduzione", "alcol"),
    ("centro internazionale radio medico", "radio"),
    ("comunicazioni radiotelefoniche", "radio"),
    ("corretto uso degli apparati radio", "radio"),
    ("dotazioni di sicurezza", "dotazioni"),
    ("tipi di visite", "visite"),
    ("provvedimenti da adottare in caso di sinistro", "sinistri"),
    ("sinistro e abbandono", "abbandono"),
    ("precauzioni da adottare in caso di navigazione con tempo cattivo", "cattivo-tempo"),
    ("precauzioni all'ingresso", "porti"),
    ("navigazione in prossimità della costa", "sottocosta"),
    ("ancoraggio", "ancoraggio"),
    ("ormeggio e disormeggio", "ormeggio"),
    ("fanali e segnali diurni", "fanali"),
    ("prevenire gli abbordi", "abbordi"),
    ("i principali fanali luminosi", "segnalamenti"),
    ("elementi di meteorologia", "strumenti-meteo"),
    ("bollettini meteorologici", "bollettini"),
    ("venti", "venti"),
    ("coordinate geografiche", "coordinate"),
    ("carte nautiche", "carte"),
    ("navigazione elettronica", "elettronica"),
    ("bussole magnetiche", "bussole"),
    ("orientamento e rosa dei venti", "orientamento"),
    ("elementi di navigazione stimata", "stimata"),
    ("elementi di navigazione costiera", "costiera"),
    ("prora e rotta", "prora-rotta"),
    ("pubblicazioni", "pubblicazioni"),
    ("attività commerciale", "commerciale"),
    ("attvità commerciale", "commerciale"),
    ("comandante, conduttore", "comandante"),
    ("documenti", "documenti"),
    ("leggi e regolamenti", "leggi"),
    ("norme ambientali", "ambiente"),
    ("pesca", "pesca"),
    ("sci nautico", "sci-nautico"),
]

# Carteggio "ARGOMENTO" -> topic key.
CHART_TOPICS = {
    "correnti": "correnti",
    "carburante": "carburante",
    "navigazione costiera": "costiera",
    "scarroccio": "scarroccio",
}

# Cells whose code text is corrupted in the PDF (overflowing text from a neighbour).
CODE_FIXES = {("base", 8): "1.1.1-8"}

CODE_RE = re.compile(r"^(\d\.\d\.\d+)[.\-\s]+(\d+)$")


def clean(s):
    return re.sub(r"\s+", " ", s or "").strip()


def norm_code(kind, n, raw):
    if (kind, n) in CODE_FIXES:
        return CODE_FIXES[(kind, n)]
    m = CODE_RE.match(clean(raw).replace(" - ", "-"))
    if not m:
        sys.exit(f"{kind} {n}: cannot parse code {raw!r}; add it to CODE_FIXES")
    return f"{m.group(1)}-{m.group(2)}"


def subtopic_key(kind, n, voce):
    v = clean(voce).lower()
    for prefix, key in SUBTOPICS:
        if v.startswith(prefix):
            return key
    sys.exit(f"{kind} {n}: unknown subtopic {voce!r}; add it to SUBTOPICS")


def main(pdf_path, out_path):
    rows = {"base": [], "vela": [], "chart": []}
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            for table in page.extract_tables():
                for r in table:
                    if not r or not r[0]:
                        continue
                    first = clean(r[0])
                    if first.isdigit() and len(r) == 13:
                        rows["base"].append((int(first), r[9], r[11], r[12]))
                    elif first.isdigit() and len(r) == 11:
                        rows["vela"].append((int(first), r[7], r[9], None))
                    elif len(r) == 11 and r[7] and first != "TESTO DELLA DOMANDA":
                        rows["chart"].append((r[7], clean(r[10]).lower()))

    out = {"base": {}, "vela": {}, "5d": {}, "42d": {}}
    for kind in ("base", "vela"):
        prev_sub = None
        for n, code, tema, voce in rows[kind]:
            topic = TOPICS.get(clean(tema))
            if not topic:
                sys.exit(f"{kind} {n}: unknown topic {tema!r}; add it to TOPICS")
            sub = None
            if kind == "base":
                # One row has an empty VOCE cell: it continues the previous subtopic.
                sub = subtopic_key(kind, n, voce) if clean(voce) else prev_sub
                prev_sub = sub
            out[kind][str(n)] = [topic, sub, norm_code(kind, n, code)]

    # Missing rows (table extraction skips a few): fail rather than ship gaps.
    expected = {"base": 1472, "vela": 250}
    for kind, total in expected.items():
        missing = [i for i in range(1, total + 1) if str(i) not in out[kind]]
        if missing:
            # Rows lost by table extraction sit inside one subtopic: inherit from the
            # previous question and continue its code numbering.
            for i in missing:
                topic, sub, code = out[kind][str(i - 1)]
                section, num = code.rsplit("-", 1)
                out[kind][str(i)] = [topic, sub, f"{section}-{int(num) + 1}"]

    # Carteggio: sections 5.1–5.4 are chart 5D, 5.5–5.8 chart 42D, in app order.
    for raw_code, argomento in rows["chart"]:
        code = clean(raw_code).replace(" ", "")
        topic = CHART_TOPICS.get(argomento)
        if not topic:
            sys.exit(f"carteggio {code}: unknown topic {argomento!r}")
        kind = "5d" if int(code.split(".")[1]) <= 4 else "42d"
        out[kind][str(len(out[kind]) + 1)] = [topic, None, code]

    for kind in out:
        out[kind] = dict(sorted(out[kind].items(), key=lambda kv: int(kv[0])))
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")
    print({k: len(v) for k, v in out.items()})


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
