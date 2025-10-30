from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    # deepview app: UI and API for visual model builder
    path('', include('deepview.urls')),
]
