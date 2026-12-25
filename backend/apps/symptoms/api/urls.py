from django.urls import path

from .views import *

urlpatterns = [
    path("chatbot/", ChatbotAPI.as_view()),
    path("test/<str:test_name>/", GetTestAPI.as_view()),
    path("test/<str:test_name>/submit/", SubmitTestAPI.as_view()),
]
