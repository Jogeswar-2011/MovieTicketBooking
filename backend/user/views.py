from rest_framework import generics
from .serializers import UserSerializer, ProfileSerializer,AdminUserSerializer
from django.contrib.auth import get_user_model
from rest_framework.permissions import AllowAny,IsAuthenticated
from rest_framework.permissions import IsAdminUser

User=get_user_model()

class RegisterUserView(generics.CreateAPIView):
    queryset=User.objects.all()
    serializer_class=UserSerializer
    permission_classes=[AllowAny]

class UserDetailView(generics.RetrieveUpdateAPIView):
    serializer_class=ProfileSerializer
    permission_classes=[IsAuthenticated]
    def get_object(self):
        return self.request.user

class AdminUserListView(generics.ListAPIView):
    queryset=User.objects.all().order_by('-date_joined')
    serializer_class=AdminUserSerializer
    permission_classes=[IsAdminUser]
