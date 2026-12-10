from django.urls import path
from .views import UserDetailView, RegisterUserView,AdminUserListView
from rest_framework_simplejwt.views import TokenObtainPairView,TokenRefreshView

urlpatterns=[
    path('register/', RegisterUserView.as_view(), name='register_user'),
    path('profile/', UserDetailView.as_view(), name='user_profile'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('admin/users/',AdminUserListView.as_view()),
    path('admin/profile',UserDetailView.as_view(),name="admin_profile")
]