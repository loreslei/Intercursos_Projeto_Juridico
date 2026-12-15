from django.urls import path

from . import views

urlpatterns = [
    path("categorias/", views.categorias, name="categorias"),
    path("triagem/", views.triagem, name="triagem"),
]
