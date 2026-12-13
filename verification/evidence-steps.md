# Screenshot steps

Start the backend and frontend from the README. Use local test accounts and listings only. Each after screenshot must show the same action after enabling only that flaw's commented fix and restarting Django when settings or Python code changed. Keep the browser URL visible. Save the images in `screenshots/` using the listed names.

## Shared test data

Create a seller account and a second account. As the seller, add a `Desk lamp` for €20 and a `Red mug` for €5. Keep the second account signed in for the access-control and injection demonstrations.

## Flaw 1: A01 Broken Access Control

As the second user, change the Desk lamp price to €1. The item card should say `Price saved`, and a signed-out shop view should show €1. This is the before state. In `backend/shop/views.py`, uncomment the seller ID comparison and its 403 response. Restart Django, try again as the second user, and capture the error with the listing still at €20.

Save `flaw-1-before-1.png` and `flaw-1-after-1.png`.

## Flaw 2: A02 Cryptographic Failures

Find the seller's numeric user ID with:

```powershell
cd backend
py -3.13 manage.py shell -c "from django.contrib.auth.models import User; print(User.objects.get(username='seller-demo').id)"
```

Run the token-forging script from the repository root, replacing `ID` with that number:

```powershell
py -3.13 verification/forge_access_token.py ID
```

Copy the printed token and use it in a request to `/api/users/me/` with an `Authorization: Bearer <token>` header. The API returns the seller's username even though the token was created without logging in. In PowerShell, you can make the request with:

```powershell
$token = "PASTE_TOKEN_HERE"
Invoke-RestMethod -Uri http://localhost:8000/api/users/me/ -Headers @{ Authorization = "Bearer $token" }
```

Capture the response. For the after state, comment out the known key and uncomment the environment-key line in `backend/webshop/settings.py`. In the terminal used to start Django, set a fresh local test value and restart the server:

```powershell
$env:DJANGO_SECRET_KEY = "local-test-key-change-this-value"
cd backend
py -3.13 manage.py runserver
```

Generate a new token with the script, repeat the request, and capture the HTTP 401 response. The token script still signs with the known demonstration key, so it cannot make a valid token after the setting changes.

Save `flaw-2-before-1.png` and `flaw-2-after-1.png`. Terminal evidence is also suitable for this case.

## Flaw 3: A03 Injection

Open the regular search URL for `lamp`:

```text
http://localhost:8000/api/items/search/?q=lamp
```

It should return the Desk lamp. Then open this encoded search URL:

```text
http://localhost:8000/api/items/search/?q=%25%27%20OR%201%3D1%20--%20
```

The SQL condition is changed by the query text, so both listings are returned. Capture the URL and JSON response. For the after state, in `backend/shop/views.py` comment out the raw SQL query and uncomment the ORM query in `search_items`. Restart Django and open the same encoded URL; it should return no matching listings.

Save `flaw-3-before-1.png` and `flaw-3-after-1.png`.

## Flaw 4: A07 Identification and Authentication Failures

Open the sign-up page and submit a new test account with a one-character password. The request succeeds in the vulnerable version. Capture the account creation result. For the after state, uncomment the `validate_password` import and `SignupSerializer.validate_password` method in `backend/shop/serializers.py`, then restart Django. Use a different username and submit another one-character password; the server should reject it with a password validation message.

Save `flaw-4-before-1.png` and `flaw-4-after-1.png`.

## Flaw 5: A09 Security Logging and Monitoring Failures

Submit an incorrect password on the log-in page. The vulnerable version returns an error but does not write an application security warning. Capture the browser result and server terminal. For the after state, uncomment the `logger.warning` line in `backend/shop/serializers.py`, restart Django, and submit another incorrect password. The terminal should now include a failed-login warning.

Save the browser captures as `flaw-5-before-1.png` and `flaw-5-after-1.png`. Save the matching server terminal captures as `flaw-5-before-2.png` and `flaw-5-after-2.png`.
