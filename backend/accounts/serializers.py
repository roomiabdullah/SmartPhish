"""
Accounts — Serializers
Registration, login, and user profile serialization.
"""

from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    """Handles user registration with password validation."""

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        validators=[validate_password],
    )
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "email", "username", "first_name", "last_name",
            "password", "password_confirm",
        ]

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError(
                {"password_confirm": "Passwords do not match."}
            )
        return attrs

    def create(self, validated_data):
        validated_data.pop("password_confirm")
        user = User.objects.create_user(**validated_data)
        return user


class UserSerializer(serializers.ModelSerializer):
    """Read-only user representation."""

    class Meta:
        model = User
        fields = [
            "id", "email", "username", "first_name", "last_name",
            "role", "is_active", "date_joined",
        ]
        read_only_fields = fields


class UserManageSerializer(serializers.ModelSerializer):
    """Admin-only serializer for managing user role and status."""

    class Meta:
        model = User
        fields = ["id", "email", "username", "first_name", "last_name",
                  "role", "is_active", "date_joined"]
        read_only_fields = ["id", "email", "username", "first_name",
                           "last_name", "date_joined"]
