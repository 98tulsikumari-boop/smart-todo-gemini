from django.db import models
from django.conf import settings 
from django.contrib.auth.models import AbstractUser 
from django.utils import timezone 
from datetime import timedelta

# Create your models here.
class User(AbstractUser):
    USER = 'user'
    ADMIN = 'admin'

    ROLL_CHOICES = [
        (USER, 'User'),
        (ADMIN, 'Admin'),
    ]

    full_name = models.CharField(max_length=100)
    username = models.CharField(max_length=50, unique=True, blank=False)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=100, choices=ROLL_CHOICES)
    profile_image = models.ImageField(upload_to="profile_images/", blank=True, null=True)

    USERNAME_Field = 'email'
    REQUIRED_FIELDS = ['full_name', 'email']

    def __str__(self):
        return self.email 

class UserToken(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='tokens'
    )
    token = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expiry_at = models.DateTimeField()

    def __str__(self):
        return f"Token for {self.user.email} expiring at {self.expiry_at}"

class LoginOTP(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    otp = models.CharField(max_length=4)
    created_at = models.DateTimeField(auto_now_add=True)
    is_used = models.BooleanField(default=False)

    def __str__(self):
        return f"OTP for {self.user.email}"


