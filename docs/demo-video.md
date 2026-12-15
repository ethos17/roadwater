# Demo video run sheet

Record locally so the SQLite shell and the site share the same file.

**Before recording**

```sh
npm run db:reset
npm start
```

Open http://localhost:3000 in one window and a second terminal in this folder.

1. **Create Nina.** Log in > Create an account. Username `Nina`, password `Password`. Log out, then log in, so both are on camera.
2. **Fill the cart.** Add four or five products. Change one quantity.
3. **Open the cart page**, then the SQLite shell:

   ```sh
   sqlite3 -box data/roadwater.db
   ```
   ```sql
   .tables
   SELECT * FROM cart_view WHERE username = 'Nina';
   ```

   `cart_view` is a saved join. To show the join itself:

   ```sql
   SELECT u.username, p.name, ci.quantity
   FROM cart_items ci
   JOIN users u ON u.id = ci.user_id
   JOIN products p ON p.id = ci.product_id
   WHERE u.username = 'Nina';
   ```

4. **Remove two items** on the cart page.
5. **Run the same query again.** It should match the page.
6. **Log out.**
7. **Log in as Nina** and open the cart. Same items as before.

Upload to YouTube as **Public** and submit the link to the "video-demo" entry on Canvas.
