from django.urls import path
from . import views

app_name = 'deepview'

urlpatterns = [
    path('', views.index, name='index'),
    path('api/generate-code/', views.generate_code, name='generate_code'),
]
