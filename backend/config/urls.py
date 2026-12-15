from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "Guia Cidadão – Administração"
admin.site.site_title = "Guia Cidadão"
admin.site.index_title = "Fluxos de triagem e checklists"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("triagem.urls")),
]
