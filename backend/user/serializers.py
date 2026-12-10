from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth import get_user_model

User=get_user_model()

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    class Meta:
        model=User
        fields=['id','name','email','phno','password']

    def create(self,validated_data):
        user=User.objects.create_user(
            name=validated_data['name'],
            email=validated_data['email'],
            phno=validated_data['phno'],
            password=validated_data['password']
        )
        return user

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model=User
        fields=['id','name','email','phno','is_staff']
        read_only_fields=['id','email','is_staff']

class AdminUserSerializer(serializers.ModelSerializer):
    class Meta:
        model=User
        fields=[
             'id',
            'name',
            'email',
            'phno',
            'is_staff',
            'date_joined',
            'last_login'
        ]