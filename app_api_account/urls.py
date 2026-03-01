from django.urls import path 
from . import views 

urlpatterns = [
    path("register/", views.register),
    path("register/verify-otp/", views.verify_registration_otp),
    path("login/", views.login),
    path("login/verify-otp/", views.verify_login_otp),
    # path("user_profile/", views.user_profile),
    # path("logout/", views.logout),
]
