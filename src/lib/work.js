// Artwork on the Design page. Files live in public/design.
const base = import.meta.env.BASE_URL + "design/";
const w = (id, file, width, height, alt) => ({ id, src: `${base}${file}.webp`, small: width > 480 ? `${base}s/${file}.webp` : null, w: width, h: height, alt });
export const work = [
  w("1", "1", 1100, 1100, "Sub 91 buy one get one free offer post"),
  w("2", "2", 1100, 1100, "Luxury campaign post with a black gift box above the clouds of Paris"),
  w("3", "3", 1100, 1100, "Invitation to the Wicca book launch in New Delhi"),
  w("4", "4", 1100, 1100, "Porsche 911 Martini 1968 poster"),
  w("5", "5", 1100, 1100, "The Midnight Mood luxury handbag post"),
  w("6", "6", 1100, 1100, "CynLr H.I.V.E event invitation"),
  w("Aspiro", "Aspiro", 215, 215, "Aspiro street lighting post: Powering Smiles, Empowering Aspirations"),
  w("FlashDeal", "FlashDealBanner", 409, 228, "Gizmore wireless earbuds flash deal banner"),
  w("FoodDay", "FoodDay", 374, 374, "Parkmate World Food Day post"),
  w("GLASS", "GLASS", 374, 374, "Holly Eyewear eye exam post with spectacles and an eye chart"),
  w("Investo", "Investo", 374, 374, "Investo Xpert real estate post with a doorway opening onto a tower"),
  w("Lakme", "Lakme", 215, 215, "Skin care post: Unzip your inner beauty"),
  w("Philips", "Philips", 845, 422, "Philips Avent banner for new mothers"),
  w("Sub", "Sub", 395, 393, "Sub 91 post about customising subs"),
  w("c4", "c4", 902, 902, "The Art of Elegance parking post"),
  w("c6", "c6", 374, 374, "Reap the Rewards post with a car wearing a crown"),
  w("e2", "e2", 329, 329, "Ezok waterproof hiking boots post"),
  w("goldPlus", "goldPlus", 412, 412, "EPACK Prefab post about a float glass manufacturing unit"),
  w("holly", "holly", 470, 470, "Holly Eyewear eye exam post with a magnifying glass"),
  w("hollyFAMILY", "hollyFAMILY", 395, 395, "Holly Eyewear post: an eye with a family inside it"),
  w("nature", "nature", 1100, 1100, "Ezok boots post: Nature is calling"),
  w("redChilli", "redChilli", 249, 249, "Nandi red chilli powder post"),
  w("volumeDown", "volumeDown", 374, 374, "Parkmate post with a volume dial"),
];
export const pick = (...ids) => ids.map((i) => work.find((x) => x.id === i));
