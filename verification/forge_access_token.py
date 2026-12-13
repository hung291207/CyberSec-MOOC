"""Create a local demo JWT using the signing key exposed in settings.py."""

import argparse
from datetime import datetime, timedelta, timezone
from uuid import uuid4

import jwt


# A02 demonstration: this key is the same known value used by the app.
KNOWN_SECRET_KEY = "public-key-known-to-everyone"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("user_id", help="ID of a local account to impersonate")
    args = parser.parse_args()

    now = datetime.now(timezone.utc)
    payload = {
        "token_type": "access",
        "exp": int((now + timedelta(minutes=5)).timestamp()),
        "iat": int(now.timestamp()),
        "jti": str(uuid4()),
        "user_id": args.user_id,
    }
    print(jwt.encode(payload, KNOWN_SECRET_KEY, algorithm="HS256"))


if __name__ == "__main__":
    main()
