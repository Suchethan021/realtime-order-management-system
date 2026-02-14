insert into public.categories (name, slug)
values
  ('Pizza', 'pizza'),
  ('Burger', 'burger'),
  ('Pasta', 'pasta'),
  ('Fries', 'fries'),
  ('Beverages', 'beverages'),
  ('Sides', 'sides'),
  ('Desserts', 'desserts')
on conflict do nothing;

insert into public.menu_items (name, description, price, image_url, is_active, category_id)
select
  v.name,
  v.description,
  v.price,
  v.image_url,
  true,
  (select id from public.categories where slug = v.category_slug)
from (
  values
    (
      'Chicken Pizza',
      'Cheesy pizza topped with chicken',
      279.00,
      'pizza-chicken.jpg',
      'pizza'
    ),
    (
      'Mexican Burger',
      'Loaded burger served with fries',
      189.00,
      'burger-mexican.jpg',
      'burger'
    ),
    (
      'Spaghetti',
      'Classic spaghetti in rich tomato sauce',
      199.00,
      'pasta-spaghetti.jpg',
      'pasta'
    ),
    (
      'Penne Pasta',
      'Penne pasta in a hearty sauce',
      189.00,
      'pasta-penne.jpg',
      'pasta'
    ),
    (
      'Orange Juice',
      'Fresh and chilled orange juice',
      99.00,
      'beverages-orange-juice.jpg',
      'beverages'
    ),
    (
      'Coffee',
      'Freshly brewed coffee',
      129.00,
      'beverages-coffee.jpg',
      'beverages'
    ),
    (
      'Lemonade',
      'Refreshing lemon drink served chilled',
      109.00,
      'beverages-lemonade.jpg',
      'beverages'
    ),
    (
      'Mojito',
      'Minty refreshing mocktail with lime',
      149.00,
      'beverages-mojito.jpg',
      'beverages'
    ),
    (
      'Blue Mocktail',
      'Icy blue mocktail with citrus notes',
      159.00,
      'beverages-blue-mocktail.jpg',
      'beverages'
    ),
    (
      'Chicken Tandoori',
      'Smoky, spice-marinated chicken',
      229.00,
      'sides-chicken-tandoori.jpg',
      'sides'
    ),
    (
      'Ramen Bowl',
      'Comforting ramen noodles in broth',
      219.00,
      'sides-ramen.jpg',
      'sides'
    ),
    (
      'Salad Bowl',
      'Fresh salad bowl with veggies and chickpeas',
      179.00,
      'sides-salad-bowl.jpg',
      'sides'
    ),
    (
      'French Toast',
      'Sweet and soft french toast with toppings',
      189.00,
      'sides-french-toast.jpg',
      'sides'
    ),
    (
      'Crepes',
      'Light crepes served with cream and berries',
      179.00,
      'sides-crepes.jpg',
      'sides'
    ),
    (
      'Brownie with Ice Cream',
      'Warm brownie topped with vanilla ice cream',
      199.00,
      'desserts-brownie-icecream.jpg',
      'desserts'
    ),
    (
      'Cupcake',
      'Soft cupcake with creamy frosting',
      129.00,
      'desserts-cupcake.jpg',
      'desserts'
    ),
    (
      'Donuts',
      'Chocolate glazed donuts with sprinkles',
      149.00,
      'sides-donuts.jpg',
      'desserts'
    ),
    (
      'Ice Cream Sundae',
      'Ice cream served with chocolate drizzle',
      169.00,
      'sides-ice-cream.jpg',
      'desserts'
    )
) as v(name, description, price, image_url, category_slug)
where not exists (
  select 1
  from public.menu_items mi
  where mi.name = v.name
);
