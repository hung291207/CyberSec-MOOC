# Cybersecurity project report draft

LINK: [Project instructions and installation](README.md). Replace this with the public repository URL before submission.

OWASP edition: Top 10 (2021)

## FLAW 1: A01 Broken Access Control

The shop lets signed-in users change a listing's price through `PATCH /api/items/<id>/price/`. In `change_item_price`, the backend gets the item by the ID in the URL, validates the submitted data, and saves it. The view checks that the requester has signed in, but it does not check whether that user owns the item. A user can change another seller's price by sending a request with that listing's ID. This is a backend authorization flaw, so hiding the price form in React would not stop a direct API request.

The [before screenshot](screenshots/flaw-1-before-1.png) shows `buyer-demo` signed in, the Lamp listed at €3.00, and the message “Price saved.” The commented fix compares `item.seller_id` with `request.user.id` and returns HTTP 403 before saving if they differ. The [after screenshot](screenshots/flaw-1-after-1.png) shows the buyer seeing “You can only edit your own listings.” In that image the listed price and the entered price both show €1, so it documents the rejection message. A separate local check confirmed that the rejected edit did not change the stored price. See the [verification notes](verification/a01-access-control.txt).

Source: [vulnerable price endpoint](backend/shop/views.py#L48) and [commented ownership fix](backend/shop/views.py#L53).

## FLAW 2: A02 Cryptographic Failures

The Django setting uses a fixed signing key that is included in the source. Django also uses this key for the JSON Web Tokens issued by SimpleJWT in this project. Anyone who reads the source can use the same key to create a token with an existing user's ID. I added a small local script, [forge_access_token.py](verification/forge_access_token.py), that creates an access token with the known key. When I sent that token to `/api/users/me/`, the backend accepted it and returned the account's username without a normal login. This shows why the signing key must stay private.

The [before screenshot](screenshots/flaw-2-before-1.png) shows the forged token request returning `buyer-demo`. The fix is to remove the source-controlled key and load a private value from the `DJANGO_SECRET_KEY` environment variable. I enabled this change and set a separate local key. The [after screenshot](screenshots/flaw-2-after-1.png) shows the same request rejected with `token_not_valid`. The fix should be commented again in the submitted demonstration version so the flaw can be shown. Use only a local test account.

Source: [known signing key](backend/webshop/settings.py#L7) and [commented environment-key fix](backend/webshop/settings.py#L10).

## FLAW 3: A03 Injection

The item search endpoint puts the `q` query parameter directly into a SQL statement using an f-string. The database therefore treats parts of the search text as SQL syntax. I sent the encoded search value `%' OR 1=1 -- ` to `/api/items/search/`. The [before screenshot](screenshots/flaw-3-before-1.png) shows the response returning both the Lamp and Mug listings, even though neither title matches the injected search. The endpoint is in Django, so changing the frontend search field would not address the backend flaw.

The commented fix uses Django's ORM filter with `title__icontains`. The ORM handles the user value as search data instead of joining it into SQL syntax. When I enabled that query, the same input returned zero matching listings. The [after screenshot](screenshots/flaw-3-after-1.png) shows the same URL with an empty JSON list. A normal search for `lamp` can be used as a control, since it should return the Lamp listing.

Source: [raw SQL search](backend/shop/views.py#L35) and [commented ORM fix](backend/shop/views.py#L40).

## FLAW 4: A07 Identification and Authentication Failures

The signup serializer creates accounts with `User.objects.create_user`, which hashes the password, but it does not run Django's password validators. The project has validators configured in settings, including a minimum length check. Those settings alone do not validate passwords submitted through this serializer. The [before screenshot](screenshots/flaw-4-before-1.png) shows `test-a09` created with a one-character password and the page displaying “Account created.”

The commented fix imports Django's `validate_password` function and calls it from `SignupSerializer.validate_password`. With the fix enabled, a one-character password was rejected with HTTP 400. The [after screenshot](screenshots/flaw-4-after-1.png) shows the minimum-length error for a different test account. The account creation endpoint remains usable with a stronger password. This is an authentication failure because the application accepts an easily guessed credential even though its Django password policy is configured.

Source: [signup without validation](backend/shop/serializers.py#L39) and [commented password-validation fix](backend/shop/serializers.py#L41).

## FLAW 5: A09 Security Logging and Monitoring Failures

The custom login serializer catches failed authentication and returns the normal error response without writing a security event. A user who repeatedly guesses passwords can therefore generate failed login attempts that are not recorded by this application logger. The [before browser screenshot](screenshots/flaw-5-before-1.png) shows an invalid login response. The [before terminal screenshot](screenshots/flaw-5-before-2.png) shows the 401 request, with no matching failed-login warning.

The fix adds a warning-level log entry with the username for each failed login. Django's logging configuration sends warnings from this serializer to the server console. I submitted a wrong password with the fix enabled; the response remained HTTP 401 and the server terminal printed a failed-login warning. The [after browser screenshot](screenshots/flaw-5-after-1.png) shows the invalid-login response, and the [after terminal screenshot](screenshots/flaw-5-after-2.png) shows the warning. The change demonstrates recording failed login activity; it does not add rate limiting or account lockout.

Source: [login serializer's missing log](backend/shop/serializers.py#L62) and [commented warning fix](backend/shop/serializers.py#L64).

## Installation

Follow the Windows, macOS, or Linux setup steps in [README.md](README.md). The project uses Django, Django REST Framework, SimpleJWT, React, and SQLite. The repository version keeps each vulnerable behavior active and its fix commented beside it. To capture an after image, enable that fix, restart Django, repeat the same request, and restore the vulnerable behavior before demonstrating the next case.

This is a report draft. Add the public repository URL, save all ten required screenshots under `screenshots/`, and revise the wording in your own words before submission.
