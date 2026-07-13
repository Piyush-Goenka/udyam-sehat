#!/usr/bin/env python3
import glob, os
from pptx import Presentation
from pptx.util import Inches

ROOT = "/Users/piyushgoenka/Desktop/New-Plans/Hackathons/IDBI-Innovate"
DECK = os.path.join(ROOT, "udyam-sehat", "shots", "deck")
OUT = os.path.join(ROOT, "Udyam Sehat - IDBI Innovate - Prototype Submission.pptx")

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
blank = prs.slide_layouts[6]

pngs = sorted(glob.glob(os.path.join(DECK, "slide-*.png")))
for f in pngs:
    s = prs.slides.add_slide(blank)
    s.shapes.add_picture(f, 0, 0, width=prs.slide_width, height=prs.slide_height)

prs.save(OUT)
print(f"Saved {OUT} with {len(pngs)} slides")
