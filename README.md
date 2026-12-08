# Ionic + Angular + RxJS + PHP + MySQL CRUD

Beginner-friendly product inventory showing the complete path from an Ionic page to MySQL.

## Architecture and request flow

```text
Ionic page/template
  -> Angular ProductService (HttpClient returns an Observable)
  -> HTTP request to products.php
  -> ProductController (routing + validation)
  -> ProductRepository (prepared SQL statement)
  -> PDO connection -> MySQL products table
  <- JSON response <- RxJS pipeline <- UI updates
```

| Operation | Frontend service | HTTP | PHP controller | SQL |
|---|---|---|---|---|
| List/search | `getAll(search)` | `GET products.php?search=x` | `index()` | `SELECT` |
| Read one | `getById(id)` | `GET products.php?id=1` | `show()` | `SELECT ... WHERE id` |
| Create | `create(input)` | `POST products.php` | `store()` | `INSERT` |
| Update | `update(id,input)` | `PUT products.php?id=1` | `update()` | `UPDATE` |
| Delete | `delete(id)` | `DELETE products.php?id=1` | `destroy()` | `DELETE` |

## What every important file does

- `frontend/src/app/app.config.ts`: enables Ionic, Angular Router, and `HttpClient` globally.
- `frontend/src/app/app.routes.ts`: maps URLs to lazy-loaded pages.
- `frontend/src/app/pages/product-list/`: list, search, refresh, and delete UI/controller.
- `frontend/src/app/pages/product-form/`: shared create/edit reactive form and validation.
- `frontend/src/app/services/product.service.ts`: the only frontend class that talks to PHP.
- `frontend/src/app/models/product.model.ts`: TypeScript contracts for products and responses.
- `frontend/src/environments/environment.ts`: PHP API base URL.
- `backend/public/products.php`: API entry point; reads HTTP method, id, and JSON body.
- `backend/src/ProductController.php`: chooses the use case and validates input.
- `backend/src/ProductRepository.php`: contains parameterized SQL and maps DB values.
- `backend/src/Database.php`: makes the secure PDO connection.
- `database/ionic_crud.sql`: creates the database/table and sample rows.

## Step-by-step phpMyAdmin / MySQL setup (XAMPP)

1. Install XAMPP if needed. Open **XAMPP Control Panel** and start **Apache** and **MySQL**.
2. Open `http://localhost/phpmyadmin` in a browser.
3. Select the **Import** tab.
4. Click **Choose File**, select `database/ionic_crud.sql`, then click **Import/Go**.
5. In the left sidebar, open `ionic_crud` then `products`. The three sample rows should appear.
6. Copy this project's `backend` folder to `C:\xampp\htdocs\crud-api`. The resulting path must be:
   `C:\xampp\htdocs\crud-api\public\products.php`.
7. Open `C:\xampp\htdocs\crud-api\config\database.php`. XAMPP normally uses user `root` and an empty password. If yours differs, edit `username` and `password`.
8. Test the backend directly: open `http://localhost/crud-api/public/products.php`. A JSON response containing the sample products confirms PHP and MySQL are connected.
9. Confirm `frontend/src/environments/environment.ts` contains:
   `apiUrl: 'http://localhost/crud-api/public'`.

Alternative manual phpMyAdmin creation: create a database named `ionic_crud` with `utf8mb4_unicode_ci`, open its **SQL** tab, and paste everything after the `USE ionic_crud;` line from `database/ionic_crud.sql`.

## Run the Ionic/Angular frontend

```powershell
cd C:\mini-proj\CRUD-ionic\frontend
npm install
npm start
```

Open `http://localhost:4200`. Keep Apache and MySQL running.

## Learn the RxJS flow

In `product-list.page.ts`, `searchControl.valueChanges` is an Observable:

1. `startWith('')` loads all products immediately.
2. `debounceTime(300)` waits until typing pauses for 300 ms.
3. `distinctUntilChanged()` skips repeated search text.
4. `combineLatest(..., refresh$)` lets search and pull-to-refresh trigger loading.
5. `switchMap()` starts the HTTP Observable and cancels the previous search request.
6. `catchError()` prevents the page stream from dying after an API error.
7. Angular's `async` pipe subscribes, displays values, and unsubscribes automatically.

Create/update/delete require an explicit `subscribe()` because HTTP Observables are lazy: no subscription means no request. `takeUntilDestroyed()` prevents subscriptions living longer than their page.

## Debug checklist

- **`Http failure response ... status 0`**: Apache is stopped, the API URL/path is wrong, or CORS origin differs.
- **Database error JSON**: start MySQL; check database name/user/password and that PDO MySQL is enabled.
- **404 from Apache**: verify the exact `htdocs/crud-api/public/products.php` path.
- **Empty list**: inspect Browser DevTools -> Network -> `products.php`, then check phpMyAdmin rows.
- **Mobile/device build later**: `localhost` means the phone itself. Change API URL to the computer's LAN IP and adjust the CORS header.

## Suggested learning exercises

1. Add a `category` column end-to-end: SQL, repository, validation, model, form, list.
2. Add sorting by price using another form control and RxJS `combineLatest`.
3. Add pagination (`page`, `limit`) to understand query parameters.
4. Move CORS to a configurable allowlist before deploying publicly.

Security already demonstrated: prepared statements prevent SQL injection, backend validation does not trust the browser, exceptions are logged without exposing database credentials, and values are JSON-encoded.
