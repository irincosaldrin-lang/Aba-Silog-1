# Aba-Silog!

Sarap ng Umaga, Silog ang Simula! — a simple, responsive online shop for a silog eatery in Litex, Quezon City.

Built with plain HTML, CSS and JavaScript (no frameworks, no build step).

## Files

```
index.html      All pages (Home, Order Now, product pages, Location, Cart)
style.css       Styles for desktop and mobile
script.js       Menu data, cart, page switching and checkout form
images/         Food photos and favicon
```

## Pages

| Link          | Page                              |
| ------------- | --------------------------------- |
| `#home`       | Home                              |
| `#menu`       | Order Now (full menu)             |
| `#tapsilog` `#tocilog` `#longsilog` `#bangsilog` `#hotsilog` | Product pages |
| `#location`   | Location and delivery area        |
| `#cart`       | Cart and checkout (Cash on Delivery only) |

## Publish on GitHub Pages

1. Create a new repository and upload everything in this folder (keep `index.html` at the top level).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After a minute your site is live at `https://<your-username>.github.io/<repo-name>/`.

## Editing the menu

Open `script.js` and edit the `MENU` list at the top (name, price, descriptions, image).

## Receiving orders

The cart is saved in the customer's browser, and "Place Order" shows a confirmation, but orders are **not sent anywhere yet**.
Look for the `NOTE` comment in `script.js` (inside the checkout submit handler) — that's where you'd connect a form service,
email, Google Sheet, or database so the store receives each order.
