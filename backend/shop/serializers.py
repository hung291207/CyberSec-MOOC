import logging

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from django.contrib.auth.models import User
from django.db import IntegrityError
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed

# Fix A07: uncomment this import with SignupSerializer.validate_password
# from django.contrib.auth.password_validation import validate_password

from .models import Item


logger = logging.getLogger(__name__)


class ItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Item
        fields = ["id", "title", "description", "price", "date_added"]
        read_only_fields = ["id", "date_added"]

    def validate_price(self, price):
        if price < 0:
            raise serializers.ValidationError("Price cannot be negative.")
        return price


class SignupSerializer(serializers.ModelSerializer):
    email = serializers.CharField(max_length=254)
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    class Meta:
        model = User
        fields = ["username", "email", "password"]

    # Fix A07: uncomment this method to validate the password.
    # A07 flaw: create_user hashes passwords, but this serializer accepts a very short password because it does not call Django's password checks
    # def validate_password(self, value):
    #     validate_password(value)
    #     return value

    def create(self, validated_data):
        try:
            return User.objects.create_user(**validated_data)
        except IntegrityError:
            username = User.normalize_username(validated_data["username"])
            if User.objects.filter(username=username).exists():
                raise serializers.ValidationError(
                    {"username": "A user with that username already exists."}
                )
            raise


class ShopTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        try:
            return super().validate(attrs)
        except AuthenticationFailed:
            # A09 flaw: a failed sign-in is returned without an audit event
            # Fix: uncomment the next line to record each failed attempt
            # logger.warning("Failed login attempt for username %r", attrs.get(self.username_field))
            raise
