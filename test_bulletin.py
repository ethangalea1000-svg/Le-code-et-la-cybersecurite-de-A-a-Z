import unittest
from bulletin import bulletin


class BulletinTest(unittest.TestCase):
    def test_parcours_normal(self):
        planning = [{"titre": "Lune", "places": 2}, {"titre": "Carte", "places": 0}, {"titre": "Météores", "places": 4}]
        self.assertEqual(bulletin(planning), (["Lune : 2", "Météores : 4"], 0))

    def test_liste_vide(self):
        self.assertEqual(bulletin([]), ([], 0))

    def test_donnees_incompletes(self):
        planning = [{"titre": "   ", "places": 2}, {"titre": "Carte"}, {"titre": "  Jupiter  ", "places": 1}]
        self.assertEqual(bulletin(planning), (["Jupiter : 1"], 2))

    def test_donnees_hors_contrat(self):
        planning = [{"titre": "Lune", "places": True}, {"titre": "Carte", "places": -1}, {"titre": "Météores", "places": "4"}]
        self.assertEqual(bulletin(planning), ([], 3))


if __name__ == "__main__":
    unittest.main()
