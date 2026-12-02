// The approved menus, one record per restaurant (schema: ./rules.ts). Transcribed exactly from the owner's final menu
// PDFs (content package 2026-12-03, kept unchanged in docs/owner-package/2026-12-03/03-Restaurant-Menus-and-Hours/):
//   Simply Benares: SIMPLY-BENARES-MENU-FINAL.pdf (10 pages; menu on pages 2–9).
//   Satvik Bhoj:    VEG-MENU-FINAL-2.pdf (2 pages; owner-confirmed as Satvik Bhoj's menu despite its Simply Benares artwork).
// Rules (owner, 2026-12-03): each outlet's own items, prices, descriptions, symbols, categories and tax/service notes
// exactly as printed; spelling is never corrected; prices are never transferred between the two menus; the approved
// disclaimer is shown with both (fact `dine.menuDisclaimer`). Item order follows the printed page: within a two-column
// section, the left column then the right. Source spellings such as "Sepcial", "PASION", "GHOSTH", "TAKDA" and
// "najakat" are the menu's own (docs/owner-package-audit.md §4).
import { publishable, type Menu, type MenuItem } from './rules.ts';

const approval = { status: 'approved' as const, by: 'Owner (content package 2026-12-03: publish each menu exactly as supplied)', date: '2026-12-03' };
const veg = ['Veg'];
const nonVeg = ['Non-veg'];
const v = (name: string, price: number, extra: Partial<MenuItem> = {}): MenuItem => ({ name, price, markers: veg, ...extra });
const nv = (name: string, price: number, extra: Partial<MenuItem> = {}): MenuItem => ({ name, price, markers: nonVeg, ...extra });
const i = (name: string, price: number, extra: Partial<MenuItem> = {}): MenuItem => ({ name, price, ...extra });
const d = (name: string, price: number, description: string, extra: Partial<MenuItem> = {}): MenuItem => ({ name, price, description, ...extra });
const hat: Pick<MenuItem, 'symbols'> = { symbols: ['chef-hat'] };
const star: Pick<MenuItem, 'symbols'> = { symbols: ['star'] };

const simplyBenares: Menu = {
  restaurant: 'simply-benares',
  source: 'SIMPLY-BENARES-MENU-FINAL.pdf (owner content package 2026-12-03), pages 2–9',
  approval,
  capitals: true,
  notes: ['**TAX APPLICABLE ON ALL ITEMS', '*WE LEVY 5% SERVICE CHARGE (OPTIONAL)'],
  categories: [
    { id: 'breakfast', title: 'BREAKFAST', items: [ // page 2; each item carries its own printed marker
      v('POORI WITH BHAJI', 140), v('CEREALS WITH HOT/COLD MILK', 155), v('STUFFED/PLAIN PARATHA', 145),
      v('IDLI /VADA WITH SAMBHAR', 140), v('HEALTHY SPROUTS', 105),
      v('PORRIDGE (DALLIYA)', 125), v('POHA', 125), v('MASALA OATS', 125),
      nv('EGG TO ORDER/BOILED (3PCS)', 175, { description: '(SERVE WITH FRIES & BREAD)' }),
    ] },
    { id: 'all-day-dining', title: 'ALL DAY DINING', items: [ // page 2
      v('CHOICE OF VEG SANDWICH (SERVED WITH FRIES)', 295), v('CHEESE & TOMATO SANDWICH (SERVED WITH FRIES)', 250),
      v('CHILLI CHEESE TOAST', 165), v('ASSORTED VEG PAKODA', 275), v('PANEER PAKODA', 295),
      v('FRENCH FRIES', 175), v('POTATO WEDGES', 175),
      nv('CHOICE OF NON-VEG SANDWICH (SERVED WITH FRIES)', 325), nv('CHICKEN PAKODA', 315),
    ] },
    { id: 'soup', title: 'SOUP', groups: [ // page 3
      { title: 'VEG', markers: veg, items: [
        i('CREAM OF VEG/ MUSHROOM/ TOMATO', 155), i('TRADITIONAL TOMATO RASAM', 170), i('VEG LEMON CORIANDER SOUP', 155),
        i('VEG HOT & SOUR SOUP', 165), i('VEG SWEET CORN', 160), i('VEG MANCHOW', 155), i('VEG CLEAR SOUP', 155),
      ] },
      { title: 'NON-VEG', markers: nonVeg, items: [
        i('NON-VEG CLEAR SOUP', 155), i('NON-VEG HOT & SOUR', 175), i('NON-VEG SWEETCORN', 175), i('NON-VEG MANCHOW', 165),
      ] },
    ] },
    { id: 'sizzler', title: 'SIZZLER', notes: ['*FOR KABOB AND PLATTERS KINDLY CHECK WITH YOUR SERVER'], groups: [ // page 3
      { title: 'VEG', markers: veg, items: [i('VEG SIZZLER', 450), i('VEG CHINESE SIZZLER', 500)] },
      { title: 'NON-VEG', markers: nonVeg, items: [i('NON VEG SIZZLER', 455), i('NON VEG CHINESE SIZZLER', 595)] },
    ] },
    { id: 'appetizers', title: 'APPETIZERS', groups: [
      { title: 'VEG', markers: veg, items: [ // page 4
        d('Paneer najakat', 450, 'Simply Benares Chef’s Sepcial!! An exquisite and delicate paneer appetizer.', hat),
        d('PANEER DIL KHUSH KEBAB', 430, 'Mashed cottage cheese and cheese well mixed with crushed peanut and herbs, batter fried served with mint Mayo.', hat),
        d('CHILLI PANEER', 425, 'Crispy Batter Fried Cottage Cheese with chillies, onions & capsicum in red chilli sauce', hat),
        d('CRISPY BABYCORN', 345, 'Batter Fried Baby Corn tossed with chopped onions in hot garlic sauce'),
        d('HONEY CHILLI POTATO', 375, 'Potato strips tossed in honey & chilli sauce finished with sesame seeds'),
        d('HARA BHARA KEBAB', 375, 'Healthy, flavorful, fried patties loaded with spinach, green peas and potatoes', hat),
        d('AJWAINI KEBAB TIKKA', 400, 'Kebabs flavored with ajwain (carom seeds) and spices.', hat),
        d('PANEER TIKKA', 425, 'Chunks of paneer marinated in spiced yogurt and cooked in traditional clay oven'),
        d('AMERICAN CORN SALT & PEPPER', 375, 'Crispy fried American corn tossed in salt and pepper.'),
        d('CHILLI MUSHROOM', 305, 'A spicy Indo-Chinese dish featuring mushrooms in a flavorful and spicy chili sauce.'),
        d('MUSHROOM KEEMA KEBAB', 425, 'Kebabs made from minced mushroom resembling keema (minced meat).'),
        d('MUSHROOM CHEESE KEBAB', 425, 'Kebabs featuring mushrooms and cheese.'),
        d('VEG SALT & PEPPER', 350, 'Spiced and seasoned mixed vegetables with a hint of pepper.'),
        d('CHEESE BALLS', 350, 'Combo of a crunchy outer crumb and a gooey cheesy centre of paneer, cornflower.'),
        d('THAI PANEER', 425, 'Paneer prepared with Thai flavors and ingredients.', hat),
        d('PESHAWARI PANEER TIKKA', 430, 'Cottage cheese cubes marinated in tandoori spices with mint flavour, roasted in low flame charcoal.', hat),
        d('bharva khumb', 420, 'Stuffed button mushrooms with lots of herbs, Indian spices marinated roasted in tandoor.'),
        d('paneer hariyali tikka', 425, 'Paneer cubes marinated in a green, herby sauce.'),
        d('BHARWA SHIMLA MIRCH', 375, 'Stuffed bell peppers with a flavorful filling.'),
        d('TANDOORI SALAD', 375, 'A tandoor-cooked salad with a smoky flavor.'),
        d('VEG MANCHURIAN', 375, 'Veg balls made from grated vegetables, deep-fried, and served in a tangy Manchurian sauce.'),
      ] },
      { title: 'NON VEG', markers: nonVeg, items: [ // page 5
        { name: 'TANDOORI CHICKEN (Half/Full)', priceText: '₹475/₹650', description: 'Chicken marinated and roasted in a tandoor oven.', ...hat },
        d('MURG MALAI TIKKA', 450, 'Creamy and succulent chicken pieces marinated and grilled.', hat),
        d('CHILLI CHICKEN', 450, 'Spicy and saucy Indo-Chinese chicken appetizer.', hat),
        d('CHICKEN LOLLYPOP', 475, 'Chicken drumettes or wings deep-fried and coated with a flavorful sauce.'),
        d('FISH CHILLI', 475, 'Spicy and tangy fish preparation with bell peppers and chili.'),
        d('FISH FINGERS', 450, 'Crispy and breaded fish strips, served with tarter sauce.', hat),
        d('MUTTON SEEKH KEBAB', 450, 'Mughlai delicacy prepared with minced mutton, onions and a blend of spices.'),
        d('MUTTON BANJARA KEBAB', 475, 'Marinated and spiced mutton chunks cooked to perfection.'),
        d('MUTTON GALOUTI', 475, '‘Galouti’ means soft and these kebabs are a literal melt-in-mouth delicacy. Minced mutton meat is marinated in a host of spices and grilled or pan-fried.', hat),
        d('MUTTON SHAMI KEBAB', 450, 'Combination of minced mutton, chana dal and few aromatic spices.'),
        d('CHICKEN SEEKH KEBAB', 450, 'Chicken molded onto a long steel skewers and placed in tandoor or even over a BBQ grill and then cooked to perfection.', hat),
        d('CHICKEN GALOUTI KEBAB', 450, 'Soft and has a melt in the mouth texture and packed with flavours from saffron, rose water, cardamon and kabab chini powder.'),
        d('KALMI KEBAB', 475, 'Chicken pieces marinated in yogurt and a special blend of achari spice mix making it the most delicious and piquant barbecue dish.'),
        d('AMRITSARI FISH TIKKA', 475, 'Popular indian appetizer served with fish steaks or chunks coated in a spicy masala.'),
        d('GARLIC TANGARI KEBAB', 525, 'chicken is marinated from the outside and stuffed with a delicious mixture. Every bite into this dish tastes divine!', hat),
        d('BAND GARLIC KEBAB', 475, 'A dish featuring mild and marinated garlic-flavored kebabs.'),
        d('MURG KANDHARI', 475, 'Kandhari Chicken is a spicy dish using red chilli, a speciality of Afghani cuisine.'),
        d('CHEF\'S SPECIAL KEBAB', 525, 'Simply Benares Chef’s Special! Minced Chicken mixed in hand picked indian Spices, roasted in juicy styles.', hat),
      ] },
    ] },
    { id: 'main-course', title: 'MAIN COURSE', groups: [
      { title: 'VEG', markers: veg, items: [ // page 6
        d('MIX DAL', 325, 'A wholesome blend of various lentils cooked to perfection.'),
        d('DAL MAKHANI', 315, 'A rich and creamy black lentil curry, often made with butter and cream.', hat),
        d('DAL TAKDA/FRIED', 280, 'Spiced lentils tempered with aromatic herbs and spices.', hat),
        d('SEASONAL MIX VEG', 315, 'A medley of seasonal vegetables cooked in a flavorful gravy.'),
        d('MUSHROOM MUTTER MASALA', 345, 'A delicious curry combining mushrooms and peas in a spiced tomato-based gravy'),
        d('PANEER TIKKA MASALA', 410, 'Grilled paneer cubes served in a creamy tomato & onion-based gravy.', hat),
        d('PANEER DO PYAZA/MUTTER', 410, 'A rich, creamy curry of soft succulent paneer and plenty of onions in a wonderful medley of spices, herbs and tomatoes.'),
        d('KADHAI PANEER', 410, 'Paneer stir-fried with bell peppers and aromatic spices.'),
        d('MALAI PANEER', 430, 'Paneer cooked in a rich, creamy gravy.'),
        d('PANEER BUTTER MASALA', 400, 'Paneer cubes in a velvety tomato and butter sauce.', hat),
        d('Palak Paneer', 410, 'Cottage cheese in a spinach-based creamy curry.'),
        d('KOFTA CURRY', 300, 'Chunks of paneer marinated in spiced yogurt and cooked in traditional clay oven'),
        d('MALAI KOFTA', 430, 'Creamy gravy with deep-fried paneer or vegetable koftas.'),
        d('ALOO DUM BANARASI', 315, 'Spiced and Stuffed potato curry in the style of Banaras.', hat),
        d('CORN PALAK', 315, 'A dish combining corn and spinach in a savory gravy.'),
        d('ALOO JEERA', 205, 'A simple and popular Indian dish consisting of potatoes (aloo) sautéed with cumin seeds (jeera) and seasoned with spices.'),
      ] },
      { title: 'NON-VEG', markers: nonVeg, items: [ // page 7
        d('MUTTON ROGAN JOSH', 550, 'Pieces of mutton braised with a gravy flavoured with garlic, ginger and aromatic spices, and in some versions incorporating onions or yoghurt.', hat),
        d('HANDI MUTTON', 600, 'Mutton cooked in a handi (clay pot) for enhanced flavor.'),
        d('MUTTON KORMA', 550, 'Mutton in a rich and creamy nut-based gravy.', hat),
        d('MUTTON UDIYA', 550, 'A traditional Indian mutton dish with bold flavors.'),
        d('BHUNA GHOSTH', 600, 'Slow-cooked, dry, and intensely spiced mutton dish.', hat),
        d('FISH CURRY', 500, 'A flavorful curry made with fish and aromatic spices.'),
        d('BUTTER CHICKEN', 475, 'Prepared with marinated chicken that\'s first grilled and then served in a rich gravy (a.k.a. curry) made with tomato, butter, and a special spice blend as a base.', hat),
        d('CHICKEN TIKKA MASALA', 475, 'Grilled chicken pieces in a creamy, spiced tomato masala.', hat),
        d('CHICKEN CURRY', 475, 'Classic chicken dish cooked in aromatic spices.'),
        d('KADHAI CHICKEN', 485, 'Chicken stir-fried with bell peppers and aromatic spices.'),
        d('CHICKEN KALI MIRCH', 475, 'A rich and creamy chicken curry made in yogurt gravy with freshly ground black pepper.'),
        d('CHICKEN LARA', 485, 'Chicken pieces cooked in a spicy and scrumptious chicken mince gravy.', hat),
        d('MURGH MUSALLAM', 495, 'Whole chicken marinated and cooked in a flavorful gravy.'),
        d('HANDI CHICKEN', 495, 'Chicken cooked in a handi (clay pot) for a rustic taste.'),
        d('SZECHUAN CHICKEN', 485, 'A spicy and flavorful Chinese chicken dish with Szechuan peppercorns and chili peppers gravy.'),
        d('EGG CURRY', 250, 'Hard-boiled eggs in a spiced and flavorful gravy.'),
      ] },
    ] },
    { id: 'indian-breads', title: 'INDIAN BREADS', markers: veg, items: [ // page 8
      { name: 'TAWA ROTI (PLAIN/BUTTER)', priceText: '₹40/45' }, { name: 'TANDOORI ROTI (PLAIN/BUTTER)', priceText: '₹45/50' },
      { name: 'TANDOORI NAAN (PLAIN/BUTTER)', priceText: '₹50/55' }, { name: 'TANDOORI GARLIC NAAN (PLAIN/BUTTER)', priceText: '₹65/70' },
      i('STUFFED KULCHA (ALOO/ONION/PANEER)', 65), i('MISSI ROTI', 65), i('LACCHA PARATHA', 70), i('ROTI BASKET (5 TYPES OF BREADS)', 250),
    ] },
    { id: 'rice-and-noodles', title: 'RICE & NOODLES', items: [ // page 8; each item carries its own printed marker
      v('CHOICE OF RICE (STEAMED/JEERA)', 205), v('CURD RICE', 215), v('PULAO', 225), v('VEG FRIED RICE', 265),
      v('VEG HAKKA NOODLES', 265), v('SZECHUAN NOODLES', 265), v('CHILLI GARLIC NOODLES', 265), v('HANDI VEG BIRYANI', 305),
      nv('NON-VEG HAKKA NOODLES', 305), nv('NON-VEG SZECHUAN NOODLES', 305), nv('NON-VEG CHILLI GARLIC NOODLES', 305),
      nv('EGG FRIED RICE', 285), nv('CHICKEN FRIED RICE', 305), nv('HANDI CHICKEN BIRYANI', 365), nv('HANDI MUTTON BIRYANI', 385),
    ] },
    { id: 'accompaniments', title: 'ACCOMPANIMENTS', markers: veg, items: [ // page 8
      i('RAITA (PLAIN/ BOONDI/ PINEAPPLE/ MIX VEG)', 105), i('SALAD', 90), i('FRUIT SALAD', 155), i('PAPAD', 95), i('MASALA PAPAD', 125),
    ] },
    { id: 'mocktails', title: 'MOCKTAILS', markers: veg, items: [ // page 9, grouped exactly as printed
      i('MOJITO', 175), i('MANGO AND PASION FRUIT FUSION', 215), i('MARGARITA', 185), i('LEMON ICEBERG', 105),
      i('COUPLE MOCKTAIL', 135), i('MAI TAI', 125), i('ICED TEA', 135),
      i('BLUE LAGOON', 105), i('VIRGIN BLUE LAGOON', 125), i('PINA COLADA', 165), i('AMERICANO', 175),
      i('BLOODY MARY', 195), i('OLD FASHION', 185), i('LEMON COLADA', 155),
    ] },
    { id: 'dessert', title: 'DESSERT', markers: veg, items: [ // page 9
      i('GULAB JAMUN', 125), i('GULAB JAMUN WITH ICE CREAM', 155), i('MOONGDAL HALWA', 180), i('SHAHI TUKDA', 155), i('SIZZLING BROWNIE', 250),
      i('CHOICE OF ICECREAM', 125), i('GAJAR HALWA (SEASONAL)', 180), i('HOT WALNUT BROWNIE', 125), i('CHOCO LAVA', 155),
    ] },
    { id: 'beverages', title: 'BEVERAGES', markers: veg, items: [ // page 9
      i('FRESH LIME SODA', 125), i('AERATED DRINK(300 ML CAN)', 60), i('CANNED JUICE BY GLASS', 150),
      i('MINERAL WATER', 25), i('TEA/COFFEE', 60), i('COLD COFFEE', 160), i('MONSTER ENERGY DRINK', 195), i('RED BULL', 185),
    ] },
  ],
};

const satvikBhoj: Menu = {
  restaurant: 'satvik-bhoj',
  source: 'VEG-MENU-FINAL-2.pdf (owner content package 2026-12-03; owner-confirmed as the Satvik Bhoj menu), pages 1–2',
  approval,
  markers: veg, // the menu's own VEG mark (page 1)
  notes: ['**GOVT TAX APPLICABLE ON ALL ITEMS'],
  statements: ['SAATVIK & JAIN MEALS ALSO AVAILABLE'],
  ratings: [
    { source: 'Tripadvisor', rating: '4.8', detail: '#1 of 40 Restaurants in Babatpur' },
    { source: 'Google', rating: '4.7', detail: '1,233 reviews' },
  ],
  // Category order as listed in the package's MENU-SOURCE-REVIEW.md (page 1, then page 2).
  categories: [
    { id: 'breakfast', title: 'Breakfast', items: [
      i('Poori with Bhaji', 180), i('Choice of Paratha', 165), i('Poha', 160), i('Cereals', 155), i('Idli/ Vada', 150),
      i('Porridge (Daliya)', 125), i('Masala Oats', 125),
    ] },
    { id: 'soup', title: 'Soup', items: [
      i('Veg. Sweet Corn Soup', 160), i('Veg. Hot & Sour', 165), i('Veg Manchow Soup', 155), i('Veg. Clear Soup', 155),
      i('Lemon Coriander Soup', 155), i('Choice of Cream Soup', 155),
    ] },
    { id: 'all-day', title: 'ALL DAY', items: [
      i('Choice of Sandwich (served with Fries)', 340, star), i('Cheese & Tomato sandwich (served with Fries)', 290),
      i('Chilli Cheese Toast', 205), i('Assorted Veg Pakoda', 275), i('Paneer Pakoda', 295, star), i('French Fries', 205),
      i('Potato Wedges', 205),
    ] },
    { id: 'appetizer', title: 'Appetizer', items: [
      i('Chilli Paneer', 480, star), i('Crispy Babycorn', 395, star), i('Honey Chilli Potato', 410), i('Chilli mushroom', 390),
      i('Hara Bhara Kebab', 410),
      i('Paneer Tikka', 450, { ...star, sourceNote: 'The star is printed between the Hara Bhara Kebab and Paneer Tikka rows; assigned to Paneer Tikka, matching the offset of every other star on the page (owner to confirm).' }),
      i('Thai Paneer', 450, star), i('Bharva khumb', 445), i('Veg Manchurian', 375, star), i('Veg Salt & Pepper', 350),
      i('American Corn Salt & Pepper', 390), i('Paneer Hariyali tikka', 425), i('Paneer Dil Khush Kebab', 430), i('Paneer Nazakat', 450),
    ] },
    { id: 'main-course', title: 'Main Course', items: [
      i('Dal Makhani', 345, star), i('Dal Tadka/ Fried', 310), i('Seasonal Mix Vegetables', 345), i('Mushroom Matar Masala', 390),
      i('Paneer Tikka Masala', 460), i('Paneer Do Pyaza', 425, star), i('Kadhai Paneer', 460), i('Paneer Butter Masala', 445, star),
      i('Kofta Curry', 300), i('Malai Kofta', 440, star), i('Aloo Dum Banarasi', 350, star), i('Corn Palak', 340),
      i('Palak Paneer', 415, star), i('Aloo jeera', 215), i('Sauté Vegetable', 250),
    ] },
    { id: 'rice-and-noodles', title: 'Rice & Noodles', items: [
      i('Choice of Rice (Steamed/Jeera)', 250), i('Curd rice', 225), i('Pulao', 275), i('Veg fried rice', 265),
      i('Handi veg biryani', 325, star), i('Veg Hakka noodles', 265), i('Schezwan noodles', 275), i('Chilli garlic noodles', 275),
    ] },
    { id: 'indian-breads', title: 'Indian Breads', items: [
      { name: 'Tawa Roti (Plain/Butter)', priceText: '₹40/45' }, { name: 'Tandoori Roti (Plain/Butter)', priceText: '₹45/50' },
      { name: 'Tandoori Naan (Plain/Butter)', priceText: '₹50/55' }, { name: 'Garlic Naan (Plain/Butter)', priceText: '₹65/70' },
      i('Stuffed Kulcha', 65), i('Missi Roti', 65), i('Laccha Paratha', 70), i('Roti basket (5 Types of Roti)', 250),
    ] },
    { id: 'sizzler', title: 'Sizzler', items: [
      i('Veg Sizzler', 540, star),
      i('Veg Chinese Sizzler', 590, { symbols: ['star', 'best-seller'], sourceNote: 'The "BEST SELLER" badge is printed directly beneath this item, inside the Sizzler box (owner to confirm it belongs to this item).' }),
    ] },
    { id: 'dessert', title: 'Dessert', items: [
      i('Gulab Jamun', 125, star), i('Gulab Jamun with Ice Cream', 155), i('Choice of Ice Cream', 125),
      i('Gajar ka Halwa (Seasonal)', 180, star), i('Moongdal Halwa', 180), i('Shahi Tukda', 155, star), i('Hot Walnut Brownie', 125),
      i('Sizzling Brownie', 250, star), i('Choco Lava', 155, star),
    ] },
    { id: 'drinks', title: 'Drinks', groups: [
      { items: [i('Tea/Coffee (with cookies)', 60), i('Choice of Milk (hot/cold)', 125), i('Choice of Shakes', 155), i('Choice of Buttermilk', 155)] },
      { title: 'MOCKTAILS', items: [i('Virgin Mojito', 185), i('Mango & Passion Fruit Fusion', 215), i('Iced Tea (Lemon/ Mint)', 135), i('Virgin Blue Lagoon', 135), i('Lemon Colada', 175)] },
      { title: 'BEVERAGES', items: [
        i('Packaged Drinking Water', 25), i('Alkaline Water', 80), i('Aerated Drink', 60), i('Canned Juice By Glass', 90), i('Soda', 125),
        i('Fresh Lime (SODA/WATER)', 125), i('Cold Coffee', 160), i('Energy Drinks', 210),
      ] },
    ] },
    { id: 'salad', title: 'Salad', items: [i('Green Salad', 90), i('Kachumber Salad', 90)] },
    { id: 'thali', title: 'Thali', items: [i('Saatvik Veg Special Thali', 490), i('Veg Special Thali', 425)] },
  ],
};

export const menus: Menu[] = [simplyBenares, satvikBhoj];

export const approvedMenu = (restaurant: Menu['restaurant']) => menus.find((m) => m.restaurant === restaurant && publishable(m));
