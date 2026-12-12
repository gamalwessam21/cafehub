import cappuccino from "@/assets/menu/cappuccino.jpg";
import icedLatte from "@/assets/menu/iced-latte.jpg";
import croissant from "@/assets/menu/croissant.jpg";
import cheesecake from "@/assets/menu/cheesecake.jpg";
import turkish from "@/assets/menu/turkish-coffee.jpg";
import club from "@/assets/menu/club-sandwich.jpg";
import lemonade from "@/assets/menu/mint-lemonade.jpg";
import molten from "@/assets/menu/molten-cake.jpg";
import espresso from "@/assets/menu/espresso.jpg";
import v60 from "@/assets/menu/v60.jpg";
import hibiscus from "@/assets/menu/hibiscus.jpg";
import matcha from "@/assets/menu/matcha.jpg";

export const PRODUCT_IMAGES: Record<string, string> = {
  cappuccino,
  "iced-latte": icedLatte,
  croissant,
  cheesecake,
  "turkish-coffee": turkish,
  "club-sandwich": club,
  "mint-lemonade": lemonade,
  "molten-cake": molten,
  espresso,
  v60,
  hibiscus,
  matcha,
};

export const IMAGE_KEYS = Object.keys(PRODUCT_IMAGES);

export function productImage(key: string | undefined) {
  if (!key) return undefined;
  if (key.startsWith("data:") || key.startsWith("http")) return key;
  return PRODUCT_IMAGES[key];
}
