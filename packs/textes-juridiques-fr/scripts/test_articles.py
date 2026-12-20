import runpy
import unittest
from pathlib import Path

extraire = runpy.run_path(str(Path(__file__).with_name("textes-juridiques.py")))["extraire_article"]


class Articles(unittest.TestCase):
    def test_bloc_structure(self):
        x = """<html xmlns="http://www.w3.org/1999/xhtml"><body>
        <div id="art_5" class="eli-subdivision"><p>Article 5</p>
        <p>Le <b>texte</b>.</p></div>Signatures<p>ANNEXE I</p></body></html>"""
        self.assertEqual(extraire(x, "5").split(), ["Article", "5", "Le", "texte."])

    def test_limites(self):
        for titre in ("Article 3", "Article 2 bis", "CHAPITRE II", "ANNEXE I", "ANNEX", "SECTION 2"):
            with self.subTest(titre=titre):
                self.assertEqual(extraire(f"Article 2\nTexte\n{titre}\nAutre", "2"), "Article 2\nTexte")

    def test_ambigu_ou_absent(self):
        for texte in ("Article 2\nA\nArticle 2\nB", "Article 20\nA"):
            with self.assertRaises(SystemExit):
                extraire(texte, "2")
