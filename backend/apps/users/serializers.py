from rest_framework import serializers
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    first_name = serializers.CharField(required=False, default='')
    last_name = serializers.CharField(required=False, default='')

    class Meta:
        model = User
        fields = ['username', 'first_name', 'last_name', 'email', 'password', 'phone']
        extra_kwargs = {
            'username': {'required': True},
            'email': {'required': True},
            'phone': {'required': False},
        }

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            phone=validated_data.get('phone', ''),
            role='customer',
        )
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        username = data.get('username')
        password = data.get('password')

        # Support login with email
        if '@' in username:
            try:
                user_obj = User.objects.get(email=username)
                username = user_obj.username
            except User.DoesNotExist:
                raise serializers.ValidationError("Invalid credentials")

        # Fetch user manually so we can distinguish blocked vs wrong password
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            raise serializers.ValidationError("Invalid credentials")

        if not user.check_password(password):
            raise serializers.ValidationError("Invalid credentials")

        # Blocked user — still issue tokens so frontend can redirect properly
        refresh = RefreshToken.for_user(user)
        is_admin = user.is_staff or user.is_superuser or user.role == 'admin'

        return {
            'user': {
                'id': user.id,
                'username': user.username,
                'name': f"{user.first_name} {user.last_name}".strip() or user.username,
                'email': user.email,
                'phone': user.phone or '',
                'role': 'super_admin' if user.is_superuser else ('admin' if is_admin else user.role),
                'is_superuser': user.is_superuser,
                'avatar': user.avatar or '',
                'is_blocked': user.is_blocked,
                'block_reason': user.block_reason or '',
            },
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }


class ProfileSerializer(serializers.ModelSerializer):
    """Used for GET /api/users/me/ and PATCH /api/users/me/"""
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'phone',
                  'role', 'is_superuser', 'is_staff', 'avatar', 'notification_settings']
        read_only_fields = ['id', 'username', 'email', 'role', 'is_superuser', 'is_staff']


class CustomerSerializer(serializers.ModelSerializer):
    """Admin: list/detail customers with order count."""
    order_count = serializers.IntegerField(source='orders.count', read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'full_name', 'first_name', 'last_name',
                  'email', 'phone', 'role', 'is_active', 'is_blocked', 'is_staff',
                  'block_reason', 'order_count', 'date_joined']
        read_only_fields = ['id', 'date_joined']

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() or obj.username

    def update(self, instance, validated_data):
        # Handle role change to admin
        if 'role' in validated_data:
            new_role = validated_data['role']
            if new_role == 'admin':
                validated_data['is_staff'] = True
        
        # Update fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        instance.save()
        return instance


class AdminStaffSerializer(serializers.ModelSerializer):
    """Admin: create/list admin staff accounts."""
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email',
                  'phone', 'role', 'is_staff', 'is_active', 'password', 'date_joined']
        read_only_fields = ['id', 'date_joined']

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        validated_data['role'] = 'admin'
        validated_data['is_staff'] = True
        user = User(**validated_data)
        if password:
            user.set_password(password)
        user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        
        # Handle role change
        if 'role' in validated_data:
            new_role = validated_data['role']
            if new_role == 'customer':
                # Downgrade from admin to customer
                validated_data['is_staff'] = False
            elif new_role == 'admin':
                # Upgrade to admin
                validated_data['is_staff'] = True
        
        # Update other fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        # Update password if provided
        if password:
            instance.set_password(password)
        
        instance.save()
        return instance
